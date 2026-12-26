import { requireUser } from '@/lib/account'
import { poofy } from '@/lib/poofy'
import { getLocale } from '@/content/locale-server'
import { formatDate, formatMoney } from '@/content/account'
import { getClientStrings } from '@/content/client'
import { Flash, InvoiceList, Section, btn } from '@/components/account/ui'

export const dynamic = 'force-dynamic'

// Every invoice Stripe has for the account (the API returns the latest 24).
export default async function AccountInvoices() {
  const { token } = await requireUser()
  const lang = await getLocale()
  const s = getClientStrings(lang)
  const res = await poofy('/api/billing', { token })
  const invoices = res.status === 200 ? (res.data.invoices ?? []) : []

  return (
    <>
      {res.status !== 200 ? <Flash tone="error">{s.errors.unavailable}</Flash> : null}
      <Section title={s.nav.invoices}>
        <InvoiceList invoices={invoices} s={s} lang={lang} formatDate={formatDate} formatMoney={formatMoney} />
      </Section>
      {invoices.length ? (
        <Section title={s.portalTitle} aside={s.portalText}>
          <form action="/api/me/portal" method="post">
            <button type="submit" className={btn}>{s.portalButton} →</button>
          </form>
        </Section>
      ) : null}
    </>
  )
}
