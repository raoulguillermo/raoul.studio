import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

// Stripe Checkout's success URL (WEB_APP_URL/billing/success) → the dashboard's.
export default async function CheckoutSuccess({ searchParams }) {
  const sp = await searchParams
  const id = sp?.session_id ? `?session_id=${encodeURIComponent(sp.session_id)}` : ''
  redirect(`/account/subscription/success${id}`)
}
