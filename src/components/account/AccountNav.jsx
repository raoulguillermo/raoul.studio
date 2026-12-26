'use client'

import { usePathname } from 'next/navigation'

// The dashboard's tabs. A plain link per page; the current one is underlined
// in the accent colour.
const TABS = [
  ['overview', '/account'],
  ['subscription', '/account/subscription'],
  ['invoices', '/account/invoices'],
  ['details', '/account/details'],
]

export default function AccountNav({ labels }) {
  const path = usePathname()
  const active = (href) => (href === '/account' ? path === href : path?.startsWith(href))
  return (
    <nav aria-label={labels.overview} className="-mx-1 overflow-x-auto">
      <ul className="flex gap-6 md:gap-8 px-1 whitespace-nowrap text-xs font-semibold uppercase tracking-wider">
        {TABS.map(([key, href]) => (
          <li key={key}>
            <a
              href={href}
              aria-current={active(href) ? 'page' : undefined}
              className={`inline-block py-3 border-b-2 transition-colors ${
                active(href) ? 'border-accent text-ink' : 'border-transparent text-mute hover:text-ink'
              }`}
            >
              {labels[key]}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
