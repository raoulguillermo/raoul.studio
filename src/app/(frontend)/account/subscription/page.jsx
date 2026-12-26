import { requireUser } from '@/lib/account'
import { getSeatPlans } from '@/lib/poofy'
import { getLocale } from '@/content/locale-server'
import { fill, formatMoney } from '@/content/account'
import { getClientStrings } from '@/content/client'
import { Flash, Section, btn } from '@/components/account/ui'
import { planView } from '@/components/account/plan'
import SeatPicker from '@/components/account/SeatPicker'

export const dynamic = 'force-dynamic'

// The subscription: what you have, and either the Stripe portal (to change
// or cancel it) or the seat picker (to start one).
export default async function AccountSubscription({ searchParams }) {
  const { user: p } = await requireUser()
  const sp = await searchParams
  const lang = await getLocale()
  const s = getClientStrings(lang)
  const v = planView(p, s, lang)
  const plans = await getSeatPlans()
  const current = plans?.find((x) => x.id === p.plan)
  const canPortal = v.subscribed || p.planStatus === 'past_due' || p.planStatus === 'canceled'

  const error = sp?.error ? (s.errors[sp.error] ?? s.errors.generic) : ''

  return (
    <>
      <Flash tone="error">{error || v.warning}</Flash>
      {sp?.canceled ? <Flash>{s.canceledCheckout}</Flash> : null}

      <Section title={s.current}>
        <p className="font-display uppercase tracking-tight2 leading-none text-4xl md:text-5xl">
          {v.name}
          {v.status ? (
            <span className={`ms-3 align-middle font-sans normal-case tracking-normal text-sm font-semibold ${v.warning ? 'text-accent' : 'text-mute'}`}>
              {v.status}
            </span>
          ) : null}
        </p>
        <div className="mt-3 space-y-1 text-sm text-ink/80">
          {v.sub ? <p>{v.sub}</p> : null}
          {v.live ? <p>{fill(s.of, { used: p.usedSeats ?? 0, total: p.seats ?? 0 })} {s.seats.toLowerCase()}</p> : null}
          {current && !p.freeForever ? (
            <p>{fill(s.perSeat, { price: formatMoney(current.pricePerSeat, current.currency, lang) })} · {fill(s.storageGB, { n: current.storageGB })}</p>
          ) : null}
        </div>
      </Section>

      {canPortal ? (
        <Section title={s.portalTitle} aside={s.portalText}>
          <form action="/api/me/portal" method="post">
            <button type="submit" className={btn}>{s.portalButton} →</button>
          </form>
        </Section>
      ) : null}

      {!v.subscribed && !p.freeForever ? (
        <Section title={s.pickTitle} aside={s.pickIntro}>
          {plans?.length ? (
            <SeatPicker plans={plans} used={p.usedSeats ?? 0} s={s} lang={lang} />
          ) : (
            <p className="text-sm text-mute">{s.pricesUnavailable}</p>
          )}
        </Section>
      ) : null}
    </>
  )
}
