import Anthropic from '@anthropic-ai/sdk'
import { anthropic, MODEL } from './client'
import { STRATEGY_SYSTEM_PROMPT } from './prompts'
import { TicketInput, StrategyAnalysis } from '@/types/ticket'

const STRATEGY_TOOL: Anthropic.Tool = {
  name: 'analyze_traffic_ticket',
  description: 'Analyze a traffic ticket and provide a detailed defense strategy.',
  input_schema: {
    type: 'object' as const,
    properties: {
      violation_summary: {
        type: 'string',
        description: 'Plain English explanation of the violation and what it means legally in this state',
      },
      defenses: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            description: { type: 'string' },
            statute_citation: {
              type: 'string',
              description: 'Specific statute code, e.g. "Texas Transportation Code §545.351"',
            },
            strength: { type: 'string', enum: ['strong', 'moderate', 'weak'] },
          },
          required: ['name', 'description', 'statute_citation', 'strength'],
        },
        description: 'Available defenses for this specific violation in this state',
      },
      recommendation: {
        type: 'string',
        enum: ['fight_not_guilty', 'request_mitigation', 'driving_class', 'pay_fine'],
        description: 'Best recommended course of action',
      },
      recommendation_reason: {
        type: 'string',
        description: 'Why this recommendation is the best option for this specific case',
      },
      estimated_outcome: {
        type: 'string',
        description: 'Realistic outcome range, e.g. "Fine likely reduced 50–70%, points possible to remove"',
      },
      urgency_note: {
        type: 'string',
        description: 'Deadline or time-sensitive information for this state and violation',
      },
    },
    required: ['violation_summary', 'defenses', 'recommendation', 'recommendation_reason', 'estimated_outcome'],
  },
}

export async function analyzeTicket(ticket: TicketInput): Promise<StrategyAnalysis> {
  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 2048,
    system: STRATEGY_SYSTEM_PROMPT,
    tools: [STRATEGY_TOOL],
    tool_choice: { type: 'any' },
    messages: [
      {
        role: 'user',
        content: `Analyze this traffic ticket and provide a defense strategy:

State: ${ticket.state}
Violation: ${ticket.violation_type}
Details: ${JSON.stringify(ticket.violation_details)}
Driving record: ${ticket.driving_record}
Fine amount: ${ticket.fine_amount ? `$${ticket.fine_amount}` : 'unknown'}
Court date: ${ticket.court_date ?? 'not provided'}

Provide the strongest possible defense strategy with specific statute citations.`,
      },
    ],
  })

  const toolUse = response.content.find(block => block.type === 'tool_use')
  if (!toolUse || toolUse.type !== 'tool_use') {
    throw new Error('Claude did not return structured strategy output')
  }

  return toolUse.input as StrategyAnalysis
}
