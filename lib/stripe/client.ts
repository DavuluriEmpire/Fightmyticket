import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-04-22.dahlia',
})

export const PRICES = {
  letter_only: 1900,  // $19.00 in cents
  full: 2900,         // $29.00 in cents
} as const
