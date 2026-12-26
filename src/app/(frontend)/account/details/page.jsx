import { requireUser } from '@/lib/account'
import { getLocale } from '@/content/locale-server'
import { fill } from '@/content/account'
import { getClientStrings } from '@/content/client'
import { Flash, Section, btn, label, link } from '@/components/account/ui'
import PasswordForm from '@/components/account/PasswordForm'

export const dynamic = 'force-dynamic'

const OK = { profile: 'saved', 'notify-sent': null, 'notify-done': 'notifyDone', 'notify-removed': 'saved' }

// Account details: name, where emails go, password.
export default async function AccountDetails({ searchParams }) {
  const { user } = await requireUser()
  const sp = await searchParams
  const lang = await getLocale()
  const s = getClientStrings(lang)

  const error = sp?.error ? (s.errors[sp.error] ?? s.errors.generic) : ''
  const ok = sp?.ok in OK && OK[sp.ok] ? s[OK[sp.ok]] : ''
  const pending = user.pendingNotificationEmail

  return (
    <>
      <Flash tone="error">{error}</Flash>
      <Flash>{ok}</Flash>

      <Section title={s.profile}>
        <form action="/api/me/profile" method="post" className="grid gap-6 sm:grid-cols-2 max-w-2xl">
          <div>
            <label htmlFor="d-first" className="field-label">{s.firstName}</label>
            <input id="d-first" name="firstName" defaultValue={user.firstName ?? ''} required maxLength={80} autoComplete="given-name" className="field-input field-sm" />
          </div>
          <div>
            <label htmlFor="d-last" className="field-label">{s.lastName}</label>
            <input id="d-last" name="lastName" defaultValue={user.lastName ?? ''} required maxLength={80} autoComplete="family-name" className="field-input field-sm" />
          </div>
          <div>
            <button type="submit" className={btn}>{s.save}</button>
          </div>
        </form>
      </Section>

      <Section title={s.email}>
        <dl className="grid gap-4 sm:grid-cols-2 text-sm max-w-2xl">
          <div>
            <dt className={label}>{s.loginEmail}</dt>
            <dd className="mt-1 text-base break-words">{user.email}</dd>
          </div>
          <div>
            <dt className={label}>{s.methods}</dt>
            <dd className="mt-1 text-base">{(user.signInMethods ?? []).map((m) => s.methodNames[m] ?? m).join(' · ') || '—'}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className={label}>{s.notifyEmail}</dt>
            <dd className="mt-1 text-base break-words">
              {user.notificationEmail ?? user.email}
              {user.notificationEmail ? (
                <form action="/api/me/notify-remove" method="post" className="inline ms-4">
                  <button type="submit" className={`${link} text-mute`}>{s.useLoginEmail}</button>
                </form>
              ) : null}
            </dd>
          </div>
        </dl>

        {pending ? (
          <form action="/api/me/notify-verify" method="post" className="mt-6 flex flex-wrap items-end gap-4 max-w-2xl">
            <p className="w-full text-sm">{fill(s.notifyPending, { email: pending })}</p>
            <div className="w-40">
              <label htmlFor="d-code" className="field-label">{s.code}</label>
              <input id="d-code" name="code" required inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="one-time-code" className="field-input field-sm" />
            </div>
            <button type="submit" className={btn}>{s.confirm}</button>
          </form>
        ) : (
          <form action="/api/me/notify-email" method="post" className="mt-6 flex flex-wrap items-end gap-4 max-w-2xl">
            <p className="w-full text-sm text-mute">{s.notifyHint}</p>
            <div className="min-w-0 flex-1 basis-56">
              <label htmlFor="d-notify" className="field-label">{s.newEmail}</label>
              <input id="d-notify" name="email" type="email" required autoComplete="email" className="field-input field-sm" />
            </div>
            <button type="submit" className={btn}>{s.sendCode}</button>
          </form>
        )}
      </Section>

      <Section title={s.password} aside={fill(s.passwordText, { email: user.email })}>
        <PasswordForm email={user.email} s={s} />
      </Section>
    </>
  )
}
