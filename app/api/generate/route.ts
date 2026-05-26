import { NextRequest, NextResponse } from 'next/server'
import { generateDocuments } from '@/lib/claude/documents'
import { createAdminClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const { ticket_id } = await request.json()

    if (!ticket_id) {
      return NextResponse.json({ error: 'ticket_id required' }, { status: 400 })
    }

    const supabase = createAdminClient()

    // Verify ticket is paid
    const { data: ticket, error: ticketError } = await supabase
      .from('tickets')
      .select('*')
      .eq('id', ticket_id)
      .single()

    if (ticketError || !ticket) {
      return NextResponse.json({ error: 'Ticket not found' }, { status: 404 })
    }

    if (ticket.status !== 'paid') {
      return NextResponse.json({ error: 'Payment required' }, { status: 402 })
    }

    // Check if documents already generated
    const { data: existing } = await supabase
      .from('ticket_documents')
      .select('*')
      .eq('ticket_id', ticket_id)
      .single()

    if (existing) {
      return NextResponse.json(existing)
    }

    // Generate documents
    const docs = await generateDocuments(
      {
        state: ticket.state,
        violation_type: ticket.violation_type,
        violation_details: ticket.violation_details,
        driving_record: ticket.driving_record,
        fine_amount: ticket.fine_amount,
        court_date: ticket.court_date,
      },
      ticket.analysis,
      ticket_id
    )

    // Save documents
    const { data: saved, error: saveError } = await supabase
      .from('ticket_documents')
      .insert(docs)
      .select()
      .single()

    if (saveError) {
      console.error('Save documents error:', saveError)
      return NextResponse.json({ error: 'Failed to save documents' }, { status: 500 })
    }

    // Update ticket status
    await supabase
      .from('tickets')
      .update({ status: 'generated' })
      .eq('id', ticket_id)

    return NextResponse.json(saved)
  } catch (error) {
    console.error('Generate error:', error)
    return NextResponse.json({ error: 'Document generation failed' }, { status: 500 })
  }
}
