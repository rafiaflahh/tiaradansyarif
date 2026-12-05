import { randomInt } from 'node:crypto'
import type { Payload } from 'payload'

export const GUEST_CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
const GUEST_CODE_LENGTH = 8

export function generateGuestCode(randomIndex: (max: number) => number = randomInt) {
  let code = ''
  for (let index = 0; index < GUEST_CODE_LENGTH; index += 1) {
    code += GUEST_CODE_ALPHABET[randomIndex(GUEST_CODE_ALPHABET.length)]
  }
  return code
}

export function normalizeGuestLookup(input: string) {
  let token = input.trim()

  try {
    const parsed = new URL(token, 'https://wedding-invitation.invalid')
    token = parsed.searchParams.get('to')?.trim() || token
  } catch {}

  const code = token.replace(/[\s-]/g, '').toUpperCase()
  const slugs = [...new Set([token.toLowerCase(), code.toLowerCase()].filter(Boolean))]

  return { code, slugs }
}

export async function generateUniqueGuestCode(payload: Pick<Payload, 'find'>) {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const code = generateGuestCode()
    const existing = await payload.find({
      collection: 'guests',
      depth: 0,
      limit: 1,
      overrideAccess: true,
      where: { code: { equals: code } },
    })
    if (existing.docs.length === 0) return code
  }

  throw new Error('Tidak dapat membuat kode tamu unik setelah 20 percobaan.')
}
