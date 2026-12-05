import React from 'react'
import type { Metadata } from 'next'
import { Cormorant_Garamond, Great_Vibes, Jost } from 'next/font/google'
import './styles.css'

const scriptFont = Great_Vibes({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-script',
})
const serifFont = Cormorant_Garamond({
  weight: ['400', '500', '600', '700'],
  subsets: ['latin'],
  variable: '--font-serif',
})
const sansFont = Jost({
  weight: ['300', '400', '500', '600'],
  subsets: ['latin'],
  variable: '--font-sans',
})

const title = 'Tiara & Syarif — Wedding Invitation'
const description =
  'A celebration of love, thoughtfully shared with the people who matter most.'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost/wedding-invitation-blue'),
  title,
  description,
  icons: { icon: `${process.env.NEXT_BASE_PATH ?? '/wedding-invitation-blue'}/favicon.svg` },
  openGraph: { title, description },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      className={`${scriptFont.variable} ${serifFont.variable} ${sansFont.variable}`}
    >
      <body className="min-h-screen text-[#081F36] antialiased">
        <div id="root" tabIndex={-1}>
          {children}
        </div>
      </body>
    </html>
  )
}
