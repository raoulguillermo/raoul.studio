import CheckoutStatus from '@/components/CheckoutStatus'
import { getLocale } from '@/content/locale-server'
import { getClientStrings } from '@/content/client'
import { link } from '@/components/account/ui'

export const dynamic = 'force-dynamic'

// Where Stripe Checkout returns after paying: ?session_id=cs_…
export default async function CheckoutSuccess({ searchParams }) {
  const sp = await searchParams
  const sessionId = String(sp?.session_id ?? '')
  const s = getClientStrings(await getLocale())
  const valid = /^cs_[A-Za-z0-9_]{1,250}$/.test(sessionId)

  return (
    <section className="max-w-2xl">
      <h2 className="font-display uppercase tracking-tight2 leading-none text-4xl md:text-5xl">
        {s.successTitle}
        <span className="text-accent">.</span>
      </h2>
      <div className="mt-6">
        {valid ? (
          <CheckoutStatus
            sessionId={sessionId}
            waiting={s.successWaiting}
            done={s.successDone}
            slow={s.successSlow}
            expired={s.successExpired}
          />
        ) : (
          <p className="text-lg md:text-xl leading-snug text-ink/80">{s.successSlow}</p>
        )}
      </div>
      <a href="/account/subscription" className={`${link} inline-block mt-8`}>{s.toSubscription} →</a>
    </section>
  )
}
