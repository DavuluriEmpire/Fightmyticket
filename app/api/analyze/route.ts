import { NextRequest, NextResponse } from 'next/server'
import { triageTicket } from '@/lib/claude/triage'
import { analyzeTicket } from '@/lib/claude/strategy'
import { createAdminClient } from '@/lib/supabase/server'
import { TicketInput } from '@/types/ticket'

export async function POST(request: NextRequest) {
  try {
    const body: TicketInput = await request.json()

    // Step 1: Triage — always runs first
    const triage = await triageTicket(body)

    // Save ticket to database
    const supabase = createAdminClient()
    const { data: ticket, error } = await supabase
      .from('tickets')
      .insert({
        state: body.state,
        violation_type: body.violation_type,
        violation_details: body.violation_details,
        driving_record: body.driving_record,
        fine_amount: body.fine_amount,
        court_date: body.court_date,
        is_cdl_holder: body.is_cdl_holder,
        prior_violation_count: body.prior_violation_count,
        triage_result: triage,
        status: 'pending',
      })
      .select()
      .single()

    if (error) {
      console.error('Supabase insert error:', error)
      return NextResponse.json({ error: `Failed to save ticket: ${error.message}` }, { status: 500 })
    }

    // If triage fails, return early — no analysis needed
    if (!triage.can_handle) {
      await supabase
        .from('tickets')
        .update({ status: 'analyzed' })
        .eq('id', ticket.id)

      return NextResponse.json({
        ticket_id: ticket.id,
        triage,
        analysis: null,
      })
    }

    // Step 2: Strategy analysis
    const analysis = await analyzeTicket(body)

    await supabase
      .from('tickets')
      .update({ analysis, status: 'analyzed' })
      .eq('id', ticket.id)

    return NextResponse.json({
      ticket_id: ticket.id,
      triage,
      analysis,
    })
  } catch (error) {
    console.error('Analyze error:', error)
    return NextResponse.json({ error: 'Analysis failed' }, { status: 500 })
  }
}
