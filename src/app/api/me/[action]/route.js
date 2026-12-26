import { NextResponse } from 'next/server'

import { poofy } from '@/lib/poofy'
import { clearSessionCookie, getToken, sameOrigin, seeOther } from '@/lib/session'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// The client dashboard's actions, on behalf of the signed-in user. The pages'
// forms are plain posts: each answers with a 303 back to its page with ?ok=
// or ?error=<key> (localized in src/content/client.js), or on to Stripe.

const PLANS = ['essential', 'pro', 'enterprise']

function back(page, params) {
  const query = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString()
  return seeOther(`/account${page}${query ? `?${query}` : ''}`)
}

const errorFor = (status) => (status === 503 ? 'unavailable' : 'generic')

export async function POST(req, { params }) {
  const { action } = await params
  if (!sameOrigin(req)) return new NextResponse(null, { status: 403 })

  const token = await getToken()
  const page = ['checkout', 'portal'].includes(action) ? '/subscription' : '/details'
  if (!token) return seeOther(`/login?next=${encodeURIComponent(`/account${page}`)}`)

  const form = await req.formData().catch(() => new FormData())
  const field = (k) => String(form.get(k) ?? '').trim()

  let call
  let ok
  let errors = {}

  if (action === 'profile') {
    const firstName = field('firstName')
    const lastName = field('lastName')
    if (!firstName || !lastName) return back(page, { error: 'invalid_name' })
    call = await poofy('/api/me', { method: 'PATCH', token, body: { firstName, lastName } })
    ok = 'profile'
    errors = { 400: 'invalid_name' }
  } else if (action === 'notify-email') {
    call = await poofy('/api/me/notification-email', { method: 'POST', token, body: { email: field('email').toLowerCase() } })
    ok = 'notify-sent'
    errors = { 400: 'invalid_email', 409: 'email_taken', 429: 'wait', 502: 'unavailable' }
  } else if (action === 'notify-verify') {
    call = await poofy('/api/me/notification-email/verify', { method: 'POST', token, body: { code: field('code') } })
    ok = 'notify-done'
    errors = { 400: 'wrong_code', 410: 'wrong_code', 429: 'too_many' }
  } else if (action === 'notify-remove') {
    call = await poofy('/api/me/notification-email', { method: 'DELETE', token })
    ok = 'notify-removed'
  } else if (action === 'checkout') {
    const plan = field('plan')
    const seats = Number.parseInt(field('seats'), 10)
    if (!PLANS.includes(plan) || !Number.isInteger(seats) || seats < 1) return back(page, { error: 'invalid_seats' })
    call = await poofy('/api/billing/checkout', { method: 'POST', token, body: { plan, seats } })
    if (call.status === 400) {
      return back(page, { error: /people on your projects/.test(call.data?.error ?? '') ? 'too_few_seats' : 'invalid_seats' })
    }
    if (call.status === 409) {
      return back(page, { error: /free forever/.test(call.data?.error ?? '') ? 'free_forever' : 'already_subscribed' })
    }
    errors = { 503: /on sale/.test(call.data?.error ?? '') ? 'not_on_sale' : 'unavailable' }
  } else if (action === 'portal') {
    call = await poofy('/api/billing/portal', { method: 'POST', token })
    errors = { 409: 'nothing_bought' }
  } else {
    return new NextResponse(null, { status: 404 })
  }

  // Expired token: sign out and sign back in.
  if (call.status === 401) {
    return clearSessionCookie(seeOther(`/login?next=${encodeURIComponent(`/account${page}`)}`))
  }
  if (call.status === 200 && call.data?.url) return NextResponse.redirect(call.data.url, 303)
  if (call.status >= 200 && call.status < 300) return back(page, ok ? { ok } : {})
  return back(page, { error: errors[call.status] ?? errorFor(call.status) })
}

// The checkout success page polls this until the webhook has applied the plan.
export async function GET(req, { params }) {
  const { action } = await params
  if (action !== 'checkout-status') return new NextResponse(null, { status: 404 })
  const token = await getToken()
  if (!token) return NextResponse.json({ status: 'unauthorized' }, { status: 401 })

  const sessionId = new URL(req.url).searchParams.get('sessionId') ?? ''
  if (!/^cs_[A-Za-z0-9_]{1,250}$/.test(sessionId)) return NextResponse.json({ status: 'unknown' }, { status: 400 })
  const { status, data } = await poofy(`/api/billing/checkout/${encodeURIComponent(sessionId)}`, { token })
  if (status !== 200) return NextResponse.json({ status: 'unknown' }, { status })
  return NextResponse.json({ status: data.status })
}
