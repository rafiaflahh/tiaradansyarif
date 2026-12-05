import { headers } from 'next/headers'
import { getPayloadClient } from '@/lib/payload'
import { invitationUrl, qrImageUrl } from '@/lib/qr'
import type { BarcodeGuest, BarcodePageData } from './types'

export const BARCODE_PAGE_SIZE = 50

export async function getBarcodeAdminContext() {
  const payload = await getPayloadClient()
  const { user } = await payload.auth({
    headers: (await headers()) as unknown as Headers,
  })

  if (!user || user.collection !== 'admins') return null
  return { payload, user }
}

export type BarcodeAdminContext = NonNullable<
  Awaited<ReturnType<typeof getBarcodeAdminContext>>
>

export async function getBarcodePageData(
  context: BarcodeAdminContext,
  requestedPage = 1,
  requestedSearch = '',
): Promise<BarcodePageData> {
  const page = Number.isFinite(requestedPage) ? Math.max(1, Math.floor(requestedPage)) : 1
  const search = requestedSearch.trim().slice(0, 120)
  const normalizedCode = search.replace(/[\s-]/g, '').toUpperCase()
  const searchConditions = search
    ? [
        { name: { like: search } },
        { slug: { like: search.toLowerCase() } },
        ...(normalizedCode ? [{ code: { like: normalizedCode } }] : []),
      ]
    : undefined

  const [result, totals, redeemed] = await Promise.all([
    context.payload.find({
      collection: 'guests',
      depth: 0,
      limit: BARCODE_PAGE_SIZE,
      page,
      sort: 'name',
      ...(searchConditions ? { where: { or: searchConditions } as any } : {}),
      user: context.user,
      overrideAccess: false,
    }),
    context.payload.find({
      collection: 'guests',
      depth: 0,
      limit: 1,
      page: 1,
      user: context.user,
      overrideAccess: false,
    }),
    context.payload.find({
      collection: 'guests',
      depth: 0,
      limit: 1,
      page: 1,
      where: { isRedeemed: { equals: true } },
      user: context.user,
      overrideAccess: false,
    }),
  ])

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost/wedding-invitation-blue'
  const guests: BarcodeGuest[] = result.docs.map((doc) => {
    const slug = String(doc.slug || '')
    const inviteUrl = invitationUrl(siteUrl, slug)
    return {
      id: String(doc.id),
      name: String(doc.name || ''),
      slug,
      code: String(doc.code || ''),
      phone: doc.phone ? String(doc.phone) : '',
      category: doc.category ? String(doc.category) : 'umum',
      isRedeemed: Boolean(doc.isRedeemed),
      redeemedAt: doc.redeemedAt ? String(doc.redeemedAt) : null,
      qrUrl: qrImageUrl(inviteUrl, 240),
      inviteUrl,
    }
  })

  return {
    guests,
    totalDocs: totals.totalDocs,
    redeemedDocs: redeemed.totalDocs,
    page: result.page ?? page,
    totalPages: Math.max(1, result.totalPages),
    pageSize: BARCODE_PAGE_SIZE,
    search,
  }
}
