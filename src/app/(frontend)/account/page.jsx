import { requireUser } from '@/lib/account'
import { poofy } from '@/lib/poofy'
import { getLocale } from '@/content/locale-server'
import { fill, formatDate, formatMoney } from '@/content/account'
import { getClientStrings, formatBytes } from '@/content/client'
import { Flash, InvoiceList, Meter, Section, Stat, btn, btnAccent, link } from '@/components/account/ui'
import { planView, shortDate } from '@/components/account/plan'

export const dynamic = 'force-dynamic'

// The overview: plan, seats, storage and the next payment at a glance, then
// the latest invoices.
export default async function AccountOverview() {
  const { token, user } = await requireUser()
  const lang = await getLocale()
  const s = getClientStrings(lang)

  const billingRes = await poofy('/api/billing', { token })
  const billing = billingRes.status === 200 ? billingRes.data : null
  const p = billing ?? user
  const v = planView(p, s, lang)
  const invoices = (billing?.invoices ?? []).slice(0, 3)

  const next =
    v.subscribed && !p.cancelAtPeriodEnd && p.planRenewsAt
      ? { value: shortDate(p.planRenewsAt, lang), sub: '' }
      : p.planStatus === 'trialing' && p.trialEndsAt
        ? { value: shortDate(p.trialEndsAt, lang), sub: s.status.trialing }
        : { value: '—', sub: p.cancelAtPeriodEnd ? v.sub : '' }

  return (
    <>
      <Flash tone="error">{v.warning}</Flash>
      {billingRes.status !== 200 && billingRes.status !== 401 ? <Flash tone="error">{s.errors.unavailable}</Flash> : null}

      <div className="grid gap-px bg-ink/15 border border-ink/15 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <Stat title={s.plan} value={v.name} sub={[v.status, v.sub].filter(Boolean).join(' · ')} warn={Boolean(v.warning)} />
        <Stat
          title={s.seats}
          value={fill(s.of, { used: p.usedSeats ?? 0, total: p.seats ?? 0 })}
          warn={(p.usedSeats ?? 0) > (p.seats ?? 0)}
        >
          <Meter used={p.usedSeats ?? 0} total={p.seats ?? 0} />
        </Stat>
        <Stat title={s.storage} value={formatBytes(p.storageUsedBytes, lang)} sub={p.storageCapBytes ? fill(s.ofTotal, { total: formatBytes(p.storageCapBytes, lang) }) : ''}>
          <Meter used={p.storageUsedBytes ?? 0} total={p.storageCapBytes ?? 0} />
        </Stat>
        <Stat title={s.nextPayment} value={next.value} sub={next.sub} />
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        {v.subscribed || p.planStatus === 'past_due' ? (
          <form action="/api/me/portal" method="post">
            <button type="submit" className={btn}>{s.portalButton} →</button>
          </form>
        ) : !p.freeForever ? (
          <a href="/account/subscription" className={btnAccent}>{s.choosePlan} →</a>
        ) : null}
        <a href="/account/subscription" className={link}>{s.nav.subscription}</a>
      </div>

      <div className="mt-12">
        <Section title={s.recentInvoices}>
          <InvoiceList invoices={invoices} s={s} lang={lang} formatDate={formatDate} formatMoney={formatMoney} />
          {billing?.invoices?.length > 3 ? (
            <a href="/account/invoices" className={`${link} inline-block mt-4`}>{s.allInvoices} →</a>
          ) : null}
        </Section>
      </div>
    </>
  )
}
