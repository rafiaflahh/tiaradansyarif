'use server'

import { headers } from 'next/headers'
import { getPayloadClient } from '@/lib/payload'

export type RsvpState = {
  success: boolean
  message: string
  errors?: Record<string, string>
}

export type GuestWish = {
  id: string
  name: string
  message: string
  createdAt: string
}

const cleanText = (value: unknown, maxLength: number) =>
  typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, maxLength) : ''

const localApiBase =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') || 'http://localhost/wedding-invitation-blue'

export async function submitRsvp(input: {
  name: string
  guestCount: number
  attendance: string
  message: string
  website?: string
}): Promise<RsvpState> {
  if (cleanText(input.website, 100)) {
    return { success: true, message: 'Terima kasih. Konfirmasi Anda telah kami terima.' }
  }

  const name = cleanText(input.name, 80)
  const message = cleanText(input.message, 500)
  const guestCount = Number(input.guestCount)
  const attendance =
    input.attendance === 'attending' || input.attendance === 'declined' ? input.attendance : ''

  const errors: Record<string, string> = {}
  if (name.length < 2) errors.name = 'Mohon masukkan nama lengkap Anda.'
  if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > 10) {
    errors.guestCount = 'Mohon pilih antara 1 hingga 10 tamu.'
  }
  if (!attendance) errors.attendance = 'Mohon pilih kehadiran Anda.'
  if (Object.keys(errors).length) {
    return { success: false, message: 'Mohon periksa kembali kolom yang ditandai.', errors }
  }

  const successMessage =
    attendance === 'attending'
      ? 'Kami telah menyiapkan tempat untuk Anda. Sampai jumpa di hari bahagia kami.'
      : 'Terima kasih atas kabarnya. Doa Anda sangat berarti bagi kami.'

  try {
    const payload = await getPayloadClient()
    await payload.create({
      collection: 'rsvps',
      data: {
        name,
        guestCount,
        attendance: attendance as 'attending' | 'declined',
        message: message || undefined,
      },
      overrideAccess: false,
    })

    if (message) {
      await payload.create({
        collection: 'guest-wishes',
        data: { name, message },
        overrideAccess: false,
      })
    }

    return { success: true, message: successMessage }
  } catch {}

  try {
    const response = await fetch(`${localApiBase}/api/rsvp.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, guestCount, attendance, message }),
      cache: 'no-store',
    })
    const data = (await response.json()) as { success?: boolean; message?: string }
    if (!response.ok || !data.success) {
      return {
        success: false,
        message: data.message || 'Konfirmasi Anda belum dapat kami simpan. Silakan coba lagi.',
      }
    }
    return { success: true, message: successMessage }
  } catch {
    return {
      success: false,
      message: 'Konfirmasi Anda belum dapat kami simpan. Silakan coba lagi.',
    }
  }
}

export async function getGuestWishes(): Promise<GuestWish[]> {
  try {
    const payload = await getPayloadClient()
    const result = await payload.find({
      collection: 'guest-wishes',
      depth: 0,
      limit: 24,
      overrideAccess: false,
      sort: '-createdAt',
    })

    return result.docs.map((wish) => ({
      id: String(wish.id),
      name: wish.name,
      message: wish.message,
      createdAt: wish.createdAt,
    }))
  } catch {}

  try {
    const response = await fetch(`${localApiBase}/api/wishes.php`, { cache: 'no-store' })
    if (!response.ok) return []
    const data = (await response.json()) as { wishes?: GuestWish[] }
    return Array.isArray(data.wishes) ? data.wishes : []
  } catch {
    return []
  }
}

export type GuestInvitation = {
  name: string
  slug: string
  isRedeemed: boolean
  redeemedAt: string | null
}

export type RedeemState = {
  success: boolean
  message: string
  guest?: {
    id?: string
    name: string
    slug?: string
    phone?: string
    category?: string
    isRedeemed?: boolean
    redeemedAt?: string
  }
}

async function requireAdmin() {
  const payload = await getPayloadClient()
  const { user } = await payload.auth({ headers: await headers() })
  if (!user || (user as { collection?: string }).collection !== 'admins') return null
  return { payload, user }
}

export async function getGuestBySlug(slug: string): Promise<GuestInvitation | null> {
  const clean = cleanText(slug, 120)
  if (!clean) return null

  try {
    const payload = await getPayloadClient()
    const result = await payload.find({
      collection: 'guests' as any,
      depth: 0,
      limit: 10,
      overrideAccess: true,
      where: { slug: { like: clean } },
    })
    const cleanLower = clean.toLowerCase()
    const doc = (result.docs as any[]).find(
      (d) => String(d.slug || '').toLowerCase() === cleanLower,
    )
    if (!doc) return null
    return {
      name: String(doc.name || ''),
      slug: String(doc.slug || clean),
      isRedeemed: Boolean(doc.isRedeemed),
      redeemedAt: doc.redeemedAt ? String(doc.redeemedAt) : null,
    }
  } catch {
    return null
  }
}

export async function redeemBarcode(token: string): Promise<RedeemState> {
  const clean = cleanText(token, 120)
  if (!clean) return { success: false, message: 'Token tidak boleh kosong.' }

  const auth = await requireAdmin()
  if (!auth) return { success: false, message: 'Unauthorized. Silakan login sebagai panitia.' }

  const { payload, user } = auth

  try {
    const normalizedCode = clean.replace(/[\s-]/g, '').toUpperCase()
    const result = await payload.find({
      collection: 'guests' as any,
      depth: 0,
      limit: 1,
      overrideAccess: false,
      user,
      where: {
        or: [
          { slug: { equals: clean } },
          ...(normalizedCode ? [{ code: { equals: normalizedCode } }] : []),
        ],
      },
    })
    const doc = result.docs[0] as any
    if (!doc) {
      return { success: false, message: 'QR Code tidak dikenali. Data tamu tidak ditemukan.' }
    }

    const guest = {
      id: String(doc.id),
      name: String(doc.name || ''),
      slug: String(doc.slug || ''),
      phone: doc.phone ? String(doc.phone) : undefined,
      category: doc.category ? String(doc.category) : undefined,
    }

    if (doc.isRedeemed) {
      return {
        success: false,
        message: 'QR Code sudah pernah digunakan dan tidak dapat dipakai lagi.',
        guest: {
          ...guest,
          isRedeemed: true,
          redeemedAt: doc.redeemedAt ? String(doc.redeemedAt) : undefined,
        },
      }
    }

    const redeemedAt = new Date().toISOString()
    await payload.update({
      collection: 'guests' as any,
      id: doc.id,
      data: { isRedeemed: true, redeemedAt },
      overrideAccess: false,
      user,
    })

    return {
      success: true,
      message: 'QR Code berhasil diverifikasi dan sudah ditukarkan.',
      guest: { ...guest, isRedeemed: true, redeemedAt },
    }
  } catch {
    return { success: false, message: 'Gagal memverifikasi QR Code. Silakan coba lagi.' }
  }
}

export async function setGuestRedeemStatus(
  guestId: string,
  redeemed: boolean,
): Promise<RedeemState> {
  const id = cleanText(guestId, 60)
  if (!id) return { success: false, message: 'Data tamu tidak valid.' }

  const auth = await requireAdmin()
  if (!auth) return { success: false, message: 'Unauthorized. Silakan login sebagai panitia.' }

  const { payload, user } = auth

  try {
    const doc = (await payload.findByID({
      collection: 'guests' as any,
      id,
      depth: 0,
      overrideAccess: false,
      user,
    })) as any

    const redeemedAt = redeemed ? new Date().toISOString() : null
    await payload.update({
      collection: 'guests' as any,
      id,
      data: { isRedeemed: redeemed, redeemedAt },
      overrideAccess: false,
      user,
    })

    return {
      success: true,
      message: redeemed
        ? `Status ${doc.name} diubah menjadi sudah ditukar.`
        : `Status ${doc.name} diubah menjadi belum ditukar.`,
      guest: {
        id: String(doc.id),
        name: String(doc.name || ''),
        slug: String(doc.slug || ''),
        phone: doc.phone ? String(doc.phone) : undefined,
        category: doc.category ? String(doc.category) : undefined,
        isRedeemed: redeemed,
        redeemedAt: redeemedAt ?? undefined,
      },
    }
  } catch {
    return { success: false, message: 'Gagal mengubah status tamu. Silakan coba lagi.' }
  }
}

