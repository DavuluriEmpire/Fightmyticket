import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe/client'
import { createAdminClient } from '@/lib/supabase/server'
import Stripe from 'stripe'

export async function POST(request: NextRequest) {
  const body = await request.text()
  const signature = request.headers.get('stripe-signature')!

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (error) {
    console.error('Webhook signature verification failed:', error)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session
    const { ticket_id, tier } = session.metadata ?? {}

    if (!ticket_id) {
      return NextResponse.json({ error: 'Missing ticket_id in metadata' }, { status: 400 })
    }

    const supabase = createAdminClient()

    // Update ticket to paid
    await supabase
      .from('tickets')
      .update({
        status: 'paid',
        stripe_payment_intent_id: session.payment_intent as string,
      })
      .eq('id', ticket_id)

    // Record payment
    await supabase.from('payments').insert({
      ticket_id,
      amount: session.amount_total,
      stripe_payment_intent_id: session.payment_intent as string,
      status: 'succeeded',
    })
  }

  return NextResponse.json({ received: true })
}
