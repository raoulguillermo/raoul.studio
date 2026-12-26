// How the account's plan reads on the dashboard. `p` holds accountPlan's
// fields from poofy-plus-api (on /api/me and /api/billing). Server-only use.

import { fill, formatDate } from '@/content/account'

export const shortDate = (value, lang) =>
  value ? new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(value)) : '—'

export function planView(p, s, lang) {
  const name = p.plan ? (s.planNames[p.plan] ?? p.plan) : s.noPlan
  const live = Boolean(p.plan) && ['active', 'trialing', 'past_due'].includes(p.planStatus)
  let status = p.planStatus ? (s.status[p.planStatus] ?? p.planStatus) : ''
  let sub = ''
  let warning = ''

  if (p.freeForever) {
    status = s.freeForever
  } else if (!p.plan && p.trialEndsAt) {
    warning = s.trialEnded
  } else if (p.planStatus === 'trialing' && p.trialEndsAt) {
    sub = fill(s.trialUntil, { date: formatDate(p.trialEndsAt, lang) })
  } else if (p.planStatus === 'past_due') {
    warning = s.pastDue
  } else if (p.planRenewsAt && live) {
    sub = fill(p.cancelAtPeriodEnd ? s.cancelsOn : s.renewsOn, { date: formatDate(p.planRenewsAt, lang) })
  }

  // Someone with a Stripe subscription (or a past one) manages it in the portal;
  // everyone else picks a plan here.
  const subscribed = live && !p.freeForever && !(p.planStatus === 'trialing' && !p.planRenewsAt)
  return { name, status, sub, warning, live, subscribed }
}
