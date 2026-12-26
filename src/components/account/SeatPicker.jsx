'use client'

import { useState } from 'react'

// Pick a number of seats; the plan follows from it (each plan covers a seat
// range). Shows the monthly total live, then posts to /api/me/checkout, which
// sends the browser on to Stripe Checkout.
export default function SeatPicker({ plans, used, s, lang }) {
  const min = Math.max(1, used || 1)
  const [seats, setSeats] = useState(min)
  const n = Math.max(1, Math.floor(Number(seats) || 0))
  const plan = plans.find((p) => n >= p.minSeats && (p.maxSeats == null || n <= p.maxSeats)) ?? plans[0]
  const money = (cents) =>
    new Intl.NumberFormat(lang, {
      style: 'currency',
      currency: (plan?.currency || 'eur').toUpperCase(),
      minimumFractionDigits: cents % 100 ? 2 : 0,
      maximumFractionDigits: 2,
    }).format(cents / 100)
  const range = (p) =>
    (p.maxSeats == null ? s.seatRangeOpen : s.seatRange).replace('{min}', p.minSeats).replace('{max}', p.maxSeats)

  return (
    <form action="/api/me/checkout" method="post">
      <ul className="grid gap-px bg-ink/15 border border-ink/15 sm:grid-cols-3">
        {plans.map((p) => {
          const on = p.id === plan?.id
          return (
            <li key={p.id} className={`p-4 md:p-5 transition-colors ${on ? 'bg-ink text-paper' : 'bg-paper'}`}>
              <p className="font-display uppercase tracking-tight2 leading-none text-2xl">{s.planNames[p.id] ?? p.id}</p>
              <p className={`mt-2 text-sm ${on ? 'text-paper/80' : 'text-mute'}`}>{range(p)}</p>
              <p className="mt-3 text-sm font-semibold">{s.perSeat.replace('{price}', money(p.pricePerSeat))}</p>
              <p className={`text-sm ${on ? 'text-paper/80' : 'text-mute'}`}>{s.storageGB.replace('{n}', p.storageGB)}</p>
            </li>
          )
        })}
      </ul>

      <div className="mt-6 flex flex-wrap items-end gap-x-8 gap-y-4">
        <div className="w-32">
          <label htmlFor="seats" className="field-label">{s.seatsLabel}</label>
          <input
            id="seats"
            name="seats"
            type="number"
            inputMode="numeric"
            min={min}
            step={1}
            required
            value={seats}
            onChange={(e) => setSeats(e.target.value)}
            className="field-input field-sm"
          />
        </div>
        <p className="pb-2">
          <span className="font-display text-3xl md:text-4xl leading-none tracking-tight2">{plan ? money(plan.pricePerSeat * n) : '—'}</span>
          <span className="ms-2 text-sm text-mute">{s.perMonth}</span>
        </p>
        <input type="hidden" name="plan" value={plan?.id ?? ''} />
        <button type="submit" className="send-btn send-sm ms-auto" disabled={!plan || n < min}>
          {s.subscribe}
          <span className="inline-block rotate-[-45deg] leading-none">→</span>
        </button>
      </div>
      {used > 0 ? <p className="mt-3 text-sm text-mute">{s.inUse.replace('{n}', used)}</p> : null}
    </form>
  )
}
