import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

// Billing moved into the client dashboard. The Stripe portal still returns
// here (poofy-plus-api's WEB_APP_URL), so keep the URL working.
export default async function PoofyEventsBilling({ searchParams }) {
  const sp = await searchParams
  const error = sp?.error ? `?error=${encodeURIComponent(sp.error)}` : ''
  redirect(`/account/subscription${error}`)
}
