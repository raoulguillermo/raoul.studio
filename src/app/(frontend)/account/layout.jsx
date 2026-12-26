import SiteHeader from '@/components/SiteHeader'
import SiteFooter from '@/components/SiteFooter'
import AccountNav from '@/components/account/AccountNav'
import { label } from '@/components/account/ui'

import { requireUser } from '@/lib/account'
import { getContent } from '@/content'
import { getLocale } from '@/content/locale-server'
import { getClientStrings } from '@/content/client'

export const metadata = {
  title: 'Account',
  robots: { index: false, follow: false },
}

// The client dashboard's shell: who's signed in, and the tabs. Each tab is
// its own page under /account.
export default async function AccountLayout({ children }) {
  const { user } = await requireUser()
  const lang = await getLocale()
  const { header, footer, ui } = getContent(lang)
  const s = getClientStrings(lang)
  const name = [user.firstName, user.lastName].filter(Boolean).join(' ')

  return (
    <>
      <SiteHeader
        variant="back"
        wordmark={header.wordmark}
        tagline={header.tagline}
        wordmarkHref="/"
        backLabel={ui.back}
        backHref="/"
      />

      <div className="pt-16 md:pt-24 flex flex-wrap items-end justify-between gap-x-10 gap-y-4 pr-16 md:pr-20">
        <h1 className="font-display uppercase tracking-tight2 leading-none text-5xl md:text-7xl">
          {s.title}
          <span className="text-accent">.</span>
        </h1>
        <div className="min-w-0 text-sm md:text-end">
          <p className={label}>{s.signedInAs}</p>
          <p className="mt-1 break-words">
            {name ? <span className="font-semibold">{name} · </span> : null}
            {user.email}
          </p>
          <form action="/api/account/logout" method="post" className="mt-1">
            <button type="submit" className="ul text-xs font-semibold uppercase tracking-wider text-mute">
              {s.signOut}
            </button>
          </form>
        </div>
      </div>

      <div className="mt-8 md:mt-10 border-b border-ink/15">
        <AccountNav labels={s.nav} />
      </div>

      <div className="pt-8 md:pt-10 pb-24 md:pb-32">{children}</div>

      <SiteFooter leftText={footer.leftText} rightText={footer.rightText} />
    </>
  )
}
