'use client'

import Link from 'next/link'

export function BarcodeNavLink() {
  return (
    <Link
      href="/admin/barcode"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '10px 16px',
        color: 'inherit',
        textDecoration: 'none',
      }}
    >
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <rect x="1" y="1" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
        <rect x="11" y="1" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
        <rect x="1" y="11" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
        <path d="M12 12h2v2h-2zM15 12h2v2h-2zM12 15h2v2h-2z" fill="currentColor" />
      </svg>
      <span>Scan QR / Status Tamu</span>
    </Link>
  )
}
