import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

// Stripe Checkout's cancel URL (WEB_APP_URL/billing/cancel) → the dashboard.
export default function CheckoutCancel() {
  redirect('/account/subscription?canceled=1')
}
