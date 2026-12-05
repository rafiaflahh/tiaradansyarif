import { redirect } from 'next/navigation'
import type { NextRequest } from 'next/server'

export function GET(request: NextRequest) {
  const host = request.headers.get('host')
  const proto = request.headers.get('x-forwarded-proto') || request.nextUrl.protocol.replace(':', '')
  const origin = process.env.NEXT_PUBLIC_SITE_URL || (host ? `${proto}://${host}` : 'http://localhost/wedding-invitation-blue')
  const logoutRedirect = new URL('/wedding-invitation-blue/', origin).toString()
  redirect(`/api/admins/logout?redirect=${encodeURIComponent(logoutRedirect)}`)
}
