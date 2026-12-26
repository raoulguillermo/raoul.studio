'use client'

import { useEffect, useState } from 'react'

// After Stripe sends someone back, wait for poofy-plus-api's webhook to apply
// the plan. The redirect alone proves nothing, so poll this checkout's status
// every 2s for up to 30s.
export default function CheckoutStatus({ sessionId, waiting, done, slow, expired }) {
  const [state, setState] = useState('pending')

  useEffect(() => {
    let stop = false
    let tries = 0
    async function check() {
      if (stop) return
      tries += 1
      const res = await fetch(`/api/me/checkout-status?sessionId=${encodeURIComponent(sessionId)}`, {
        cache: 'no-store',
      }).catch(() => null)
      const data = res ? await res.json().catch(() => ({})) : {}
      if (data.status === 'complete' || data.status === 'expired') return setState(data.status)
      if (tries >= 15) return setState('slow')
      setTimeout(check, 2000)
    }
    check()
    return () => {
      stop = true
    }
  }, [sessionId])

  const text = { complete: done, slow, expired }[state] ?? waiting
  return (
    <p role="status" aria-live="polite" className="text-lg md:text-xl leading-snug text-ink/80">
      {state === 'complete' ? <span className="text-accent">✓ </span> : null}
      {text}
    </p>
  )
}
