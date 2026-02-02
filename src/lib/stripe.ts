import Stripe from "stripe"
export const stripeClient = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2026-01-28.clover", // Latest API version as of Stripe SDK v20.0.0
})