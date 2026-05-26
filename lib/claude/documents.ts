import Anthropic from '@anthropic-ai/sdk'
import { anthropic, MODEL } from './client'
import { DOCUMENT_SYSTEM_PROMPT } from './prompts'
import { TicketInput, StrategyAnalysis, TicketDocuments, DocumentChecklist } from '@/types/ticket'

const DOCUMENTS_TOOL: Anthropic.Tool = {
  name: 'generate_ticket_documents',
  description: 'Generate a court letter, hearing script, and preparation checklist for a traffic ticket case.',
  input_schema: {
    type: 'object' as const,
    properties: {
      court_letter: {
        type: 'string',
        description: 'Formal, print-ready letter to the court. Professional, factual, cites statutes.',
      },
      hearing_script: {
        type: 'string',
        description: 'Word-for-word script for the court hearing. Uses [PAUSE] markers and [IF JUDGE ASKS X, SAY Y] conditionals.',
      },
      checklist: {
        type: 'object',
        properties: {
          bring: {
            type: 'array',
            items: { type: 'string' },
            description: 'Documents and items to bring to court',
          },
          say: {
            type: 'array',
            items: { type: 'string' },
            description: 'Key phrases and approaches to use',
          },
          avoid: {
            type: 'array',
            items: { type: 'string' },
            description: 'Things NOT to say or do in court',
          },
        },
        required: ['bring', 'say', 'avoid'],
      },
    },
    required: ['court_letter', 'hearing_script', 'checklist'],
  },
}

export async function generateDocuments(
  ticket: TicketInput,
  analysis: StrategyAnalysis,
  ticketId: string
): Promise<Omit<TicketDocuments, 'id' | 'letter_pdf_url' | 'script_pdf_url' | 'created_at'>> {
  const topDefenses = analysis.defenses
    .sort((a, b) => {
      const order = { strong: 0, moderate: 1, weak: 2 }
      return order[a.strength] - order[b.strength]
    })
    .slice(0, 3)

  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 4096,
    system: DOCUMENT_SYSTEM_PROMPT,
    tools: [DOCUMENTS_TOOL],
    tool_choice: { type: 'any' },
    messages: [
      {
        role: 'user',
        content: `Generate court documents for this traffic ticket case:

State: ${ticket.state}
Violation: ${ticket.violation_type}
Details: ${JSON.stringify(ticket.violation_details)}
Driving record: ${ticket.driving_record}
Fine amount: ${ticket.fine_amount ? `$${ticket.fine_amount}` : 'unknown'}
Court date: ${ticket.court_date ?? 'not provided'}

Strategy recommendation: ${analysis.recommendation}
Reason: ${analysis.recommendation_reason}

Top defenses to use:
${topDefenses.map(d => `- ${d.name} (${d.statute_citation}): ${d.description}`).join('\n')}

Generate a professional court letter and hearing script the defendant can use to represent themselves.`,
      },
    ],
  })

  const toolUse = response.content.find(block => block.type === 'tool_use')
  if (!toolUse || toolUse.type !== 'tool_use') {
    throw new Error('Claude did not return structured document output')
  }

  const output = toolUse.input as {
    court_letter: string
    hearing_script: string
    checklist: DocumentChecklist
  }

  return {
    ticket_id: ticketId,
    court_letter: output.court_letter,
    hearing_script: output.hearing_script,
    checklist: output.checklist,
  }
}
