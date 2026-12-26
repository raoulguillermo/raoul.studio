// Small building blocks shared by the /account pages: one look, compact.

export const label = 'text-mute text-[11px] font-semibold uppercase tracking-[0.18em]'

export const btn =
  'inline-flex items-center gap-2 border-2 border-ink px-4 py-2 text-xs font-semibold uppercase tracking-wider hover:bg-ink hover:text-paper transition-colors disabled:opacity-50'
export const btnAccent =
  'inline-flex items-center gap-2 border-2 border-accent bg-accent text-paper px-4 py-2 text-xs font-semibold uppercase tracking-wider hover:opacity-80 transition-opacity disabled:opacity-50'
export const link = 'ul text-xs font-semibold uppercase tracking-wider'

// A titled block: label on the left on wide screens, content on the right.
export function Section({ title, aside, children }) {
  return (
    <section className="border-t border-ink/15 py-8 md:py-10 grid gap-4 md:grid-cols-12">
      <div className="md:col-span-4">
        <h2 className={label}>{title}</h2>
        {aside ? <p className="mt-2 text-sm text-mute max-w-xs">{aside}</p> : null}
      </div>
      <div className="md:col-span-8 min-w-0">{children}</div>
    </section>
  )
}

// One cell of the stat grid on the overview.
export function Stat({ title, value, sub, warn = false, children }) {
  return (
    <div className="bg-paper p-5 md:p-6 min-w-0">
      <p className={label}>{title}</p>
      <p className="mt-3 font-display uppercase tracking-tight2 leading-none text-3xl md:text-4xl truncate">{value}</p>
      {sub ? <p className={`mt-2 text-sm ${warn ? 'text-accent font-semibold' : 'text-mute'}`}>{sub}</p> : null}
      {children}
    </div>
  )
}

// used/total as a thin bar.
export function Meter({ used, total }) {
  const pct = total > 0 ? Math.min(100, Math.round((used / total) * 100)) : 0
  return (
    <div className="mt-3 h-1 bg-ink/10" aria-hidden="true">
      <div className={`h-full ${pct >= 90 ? 'bg-accent' : 'bg-ink'}`} style={{ width: `${pct}%` }} />
    </div>
  )
}

// A message under the page nav: ?error= or ?ok= from a form post.
export function Flash({ tone = 'ok', children }) {
  if (!children) return null
  return (
    <p
      role={tone === 'error' ? 'alert' : 'status'}
      className={`mb-8 border-l-4 pl-4 text-base leading-snug ${tone === 'error' ? 'border-accent' : 'border-ink'}`}
    >
      {children}
    </p>
  )
}

// The invoice rows, used on the overview (latest few) and the invoices page.
export function InvoiceList({ invoices, s, lang, formatDate, formatMoney }) {
  if (!invoices.length) return <p className="text-sm text-mute">{s.noInvoices}</p>
  return (
    <ul className="border-t border-ink/15 text-sm">
      {invoices.map((inv) => (
        <li key={inv.id} className="border-b border-ink/15 py-3 grid grid-cols-[1fr_auto] md:grid-cols-[10rem_1fr_6rem_6rem_auto] gap-x-4 gap-y-1 items-baseline">
          <span>{formatDate(inv.date, lang)}</span>
          <span className="text-mute truncate order-3 md:order-none">{inv.number}</span>
          <span className="font-semibold text-end md:text-start">{formatMoney(inv.total, inv.currency, lang)}</span>
          <span className={`order-4 md:order-none ${inv.status === 'paid' ? 'text-mute' : 'text-accent font-semibold'}`}>
            {s.invoiceStatus[inv.status] ?? inv.status}
          </span>
          <span className="order-5 md:order-none col-span-2 md:col-span-1 flex gap-4 md:justify-end">
            {inv.hostedUrl ? <a href={inv.hostedUrl} target="_blank" rel="noopener noreferrer" className={link}>{s.invoiceView}</a> : null}
            {inv.pdfUrl ? <a href={inv.pdfUrl} target="_blank" rel="noopener noreferrer" className={link}>{s.invoicePdf}</a> : null}
          </span>
        </li>
      ))}
    </ul>
  )
}
