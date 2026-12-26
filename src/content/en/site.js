// Site chrome: header, full-page menu, poster rail, footer.

export const header = {
  wordmark: 'raoul.studio',
  tagline: 'software innovation, architecture & development',
  wordmarkHref: '/',
  ctaLabel: 'contact',
  ctaHref: '/contact',
}

export const menu = {
  columns: [
    {
      heading: '01 — Studio',
      links: [
        { label: 'About', href: '/about' },
        { label: 'Process', href: '/process' },
        { label: 'Blog', href: '/blog' },
      ],
    },
    {
      heading: '02 — Work',
      links: [
        { label: 'Work', href: '/work' },
        { label: 'Services', href: '/services' },
        { label: 'Software', href: '/software' },
      ],
    },
    {
      heading: '03 — Connect',
      links: [
        { label: 'Contact', href: '/contact' },
        { label: 'Account', href: 'https://account.raoul.studio' },
        { label: 'Instagram', href: 'https://instagram.com/raoulguillermo' },
        { label: 'Privacy', href: '/privacy' },
        { label: 'Terms', href: '/terms' },
      ],
    },
  ],
  footerLeft: '© studio.raoul · 2026',
  footerPhone: '+31 (970) 065 - 30693',
  footerPhoneHref: 'tel:+3197006530693',
  footerRightLabel: 'hello@raoul.studio',
  footerRightHref: '/contact',
}

// Chrome strings that live in JSX rather than page content.
export const ui = {
  consent: {
    text: 'We use cookies from Google, Meta and TikTok to measure which ads work. Only if you’re OK with that.',
    accept: 'Accept',
    reject: 'Decline',
    more: 'Privacy policy',
    settings: 'Cookie settings',
  },
  a11y: {
    openMenu: 'Open menu',
    call: 'Call',
    account: 'Account',
    scrollToBottom: 'Scroll to bottom',
    chat: 'Let’s talk',
    language: 'Language',
    changeLanguage: 'Change language',
    closeLanguageMenu: 'Close language menu',
  },
  back: 'Back',
  projectLabel: 'Project №',
  form: {
    sendingButton: 'sending…',
    sendingStatus: 'Sending…',
    successStatus: '✓ Message sent — the studio replies within 24h.',
    errorStatus:
      '✕ Something went wrong. Try again, or write to hello@raoul.studio.',
    validationStatus: '✕ Check the highlighted field(s) and try again.',
  },
}

export const posterRail = {
  middleText: 'studio.raoul designs, builds and is in business with you.',
}

export const footer = {
  leftText: '© 2026 studio.raoul · KvK 24469404',
  rightText: 'Rotterdam · EU',
  phone: '+31 (970) 065 - 30693',
  phoneHref: 'tel:+3197006530693',
}
