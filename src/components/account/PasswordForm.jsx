'use client'

import { useState } from 'react'

import { btn } from './ui'

// Change (or set) the password with an emailed code: the same forgot/reset
// calls as the login page, for the signed-in user's own email. A successful
// reset hands back a fresh session cookie, so they stay signed in.
export default function PasswordForm({ email, s }) {
  const [step, setStep] = useState('start')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function post(action, body) {
    const res = await fetch(`/api/account/${action}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, ...body }),
    }).catch(() => null)
    const data = res ? await res.json().catch(() => ({})) : { error: 'unavailable' }
    return res?.ok ? null : data.error || 'generic'
  }

  async function sendCode() {
    setBusy(true)
    setError('')
    const err = await post('forgot', {})
    setBusy(false)
    if (err) return setError(s.errors[err] ?? s.errors.generic)
    setStep('code')
  }

  async function reset(e) {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.currentTarget))
    setBusy(true)
    setError('')
    const err = await post('reset', { code: f.code, password: f.password })
    setBusy(false)
    if (err === 'too_many') setStep('start')
    if (err) return setError(s.errors[err] ?? s.errors.generic)
    setStep('done')
  }

  const status = (
    <p role="status" className="text-sm text-accent font-semibold min-h-[1.25rem]">{error}</p>
  )

  if (step === 'done') return <p role="status" className="text-sm font-semibold">✓ {s.passwordDone}</p>

  if (step === 'code') {
    return (
      <form onSubmit={reset} className="grid gap-6 sm:grid-cols-2 max-w-2xl">
        <div>
          <label htmlFor="p-code" className="field-label">{s.code}</label>
          <input id="p-code" name="code" required inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="one-time-code" className="field-input field-sm" />
        </div>
        <div>
          <label htmlFor="p-new" className="field-label">
            {s.newPassword}
            <span className="opacity-60 normal-case tracking-normal"> — {s.passwordHint}</span>
          </label>
          <input id="p-new" name="password" type="password" required minLength={8} autoComplete="new-password" className="field-input field-sm" />
        </div>
        <div className="sm:col-span-2 flex flex-wrap items-center gap-4">
          <button type="submit" className={btn} disabled={busy}>{busy ? s.working : s.setPassword}</button>
          {status}
        </div>
      </form>
    )
  }

  return (
    <div className="flex flex-wrap items-center gap-4">
      <button type="button" className={btn} onClick={sendCode} disabled={busy}>{busy ? s.working : s.sendCode}</button>
      {status}
    </div>
  )
}
