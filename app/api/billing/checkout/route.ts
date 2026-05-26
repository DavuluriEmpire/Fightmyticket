import { NextRequest, NextResponse } from 'next/server'
import { stripe, PRICES } from '@/lib/stripe/client'
import { createAdminClient } from '@/lib/supabase/server'
import { PaymentTier } from '@/types/ticket'

export async function POST(request: NextRequest) {
  try {
    const { ticket_id, tier }: { ticket_id: string; tier: PaymentTier } = await request.json()

    if (!ticket_id || !tier) {
      return NextResponse.json({ error: 'ticket_id and tier required' }, { status: 400 })
    }

    const supabase = createAdminClient()

    const { data: ticket, error } = await supabase
      .from('tickets')
      .select('id, status, state, violation_type')
      .eq('id', ticket_id)
      .single()

    if (error || !ticket) {
      return NextResponse.json({ error: 'Ticket not found' }, { status: 404 })
    }

    if (ticket.status === 'paid' || ticket.status === 'generated') {
      return NextResponse.json({ error: 'Ticket already paid' }, { status: 400 })
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL

    // Dev bypass: skip Stripe when keys are not configured
    if (
      !process.env.STRIPE_SECRET_KEY ||
      process.env.STRIPE_SECRET_KEY.startsWith('your_stripe')
    ) {
      await supabase
        .from('tickets')
        .update({ status: 'paid' })
        .eq('id', ticket_id)

      return NextResponse.json({
        checkout_url: `${appUrl}/ticket/${ticket_id}/documents?dev_bypass=1`,
      })
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: tier === 'full' ? 'Full Defense Kit' : 'Court Letter',
              description: tier === 'full'
                ? 'Court letter + hearing script + preparation checklist'
                : 'Professional court letter to contest or reduce your ticket',
            },
            unit_amount: PRICES[tier],
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${appUrl}/ticket/${ticket_id}/documents?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/ticket/${ticket_id}`,
      metadata: {
        ticket_id,
        tier,
      },
    })

    return NextResponse.json({ checkout_url: session.url })
  } catch (error) {
    console.error('Checkout error:', error)
    return NextResponse.json({ error: 'Failed to create checkout session' }, { status: 500 })
  }
}
