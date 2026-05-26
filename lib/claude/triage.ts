import { anthropic, MODEL } from './client'
import { TRIAGE_SYSTEM_PROMPT } from './prompts'
import { TicketInput, TriageResult } from '@/types/ticket'
import { isInScope, getViolation } from '@/lib/violations'

const TRIAGE_TOOL: Anthropic.Tool = {
  name: 'assess_case_complexity',
  description: 'Assess whether this traffic ticket case is appropriate for self-representation without an attorney.',
  input_schema: {
    type: 'object' as const,
    properties: {
      can_handle: {
        type: 'boolean',
        description: 'Whether the app can safely assist with this case for self-representation',
      },
      confidence: {
        type: 'string',
        enum: ['high', 'medium', 'low'],
        description: 'Confidence level in self-representation success',
      },
      reason: {
        type: 'string',
        description: 'Plain English explanation of the assessment',
      },
      attorney_reason: {
        type: 'string',
        description: 'If cannot handle: specific reason why an attorney is needed',
      },
      risk_flags: {
        type: 'array',
        items: { type: 'string' },
        description: 'Specific risk factors identified (e.g., criminal exposure, CDL, repeat offenses)',
      },
    },
    required: ['can_handle', 'confidence', 'reason', 'risk_flags'],
  },
}

import Anthropic from '@anthropic-ai/sdk'

export async function triageTicket(ticket: TicketInput): Promise<TriageResult> {
  // Fast path: out-of-scope violations never need Claude
  if (!isInScope(ticket.violation_type)) {
    const violation = getViolation(ticket.violation_type)
    return {
      can_handle: false,
      confidence: 'high',
      reason: violation?.attorney_required_reason ?? 'This violation requires an attorney.',
      attorney_reason: violation?.attorney_required_reason,
      risk_flags: ['out_of_scope_violation'],
    }
  }

  // Fast path: CDL holders always need an attorney for moving violations
  if (ticket.is_cdl_holder) {
    return {
      can_handle: false,
      confidence: 'high',
      reason: 'CDL holders face career-ending consequences from moving violations. An attorney who specializes in CDL cases is essential.',
      attorney_reason: 'CDL license at risk — any moving violation conviction can result in disqualification.',
      risk_flags: ['cdl_holder'],
    }
  }

  // Fast path: Excessive speed (25+ mph over) — reckless driving territory
  if (ticket.violation_type === 'speeding_minor' &&
      ticket.violation_details.speed_over_limit &&
      ticket.violation_details.speed_over_limit >= 25) {
    return {
      can_handle: false,
      confidence: 'high',
      reason: 'Speeding 25+ mph over the limit can be charged as reckless driving, a criminal offense in most states.',
      attorney_reason: 'Risk of criminal reckless driving charge — attorney strongly recommended.',
      risk_flags: ['excessive_speed', 'potential_criminal_charge'],
    }
  }

  // Fast path: too many prior violations
  if (ticket.prior_violation_count && ticket.prior_violation_count >= 3) {
    return {
      can_handle: false,
      confidence: 'high',
      reason: '3 or more prior violations within 12 months puts your license at serious risk of suspension. An attorney can negotiate to protect your driving record.',
      attorney_reason: 'License suspension risk — too many prior violations for safe self-representation.',
      risk_flags: ['multiple_prior_violations', 'license_suspension_risk'],
    }
  }

  // Use Claude for nuanced assessment of borderline cases
  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 1024,
    system: TRIAGE_SYSTEM_PROMPT,
    tools: [TRIAGE_TOOL],
    tool_choice: { type: 'any' },
    messages: [
      {
        role: 'user',
        content: `Assess this traffic ticket case:

State: ${ticket.state}
Violation: ${ticket.violation_type}
Details: ${JSON.stringify(ticket.violation_details)}
Driving record: ${ticket.driving_record}
Prior violations: ${ticket.prior_violation_count ?? 0}
CDL holder: ${ticket.is_cdl_holder ?? false}

Can this person safely represent themselves in traffic court?`,
      },
    ],
  })

  const toolUse = response.content.find(block => block.type === 'tool_use')
  if (!toolUse || toolUse.type !== 'tool_use') {
    // Fallback to safe default
    return {
      can_handle: true,
      confidence: 'medium',
      reason: 'Standard traffic infraction — self-representation is appropriate.',
      risk_flags: [],
    }
  }

  return toolUse.input as TriageResult
}
