import assert from 'node:assert/strict'
import test from 'node:test'

const { generateGuestCode, normalizeGuestLookup } = await import('../src/lib/guest-code.ts')

test('guest code is eight unambiguous uppercase alphanumeric characters', () => {
  const code = generateGuestCode(() => 0)

  assert.equal(code.length, 8)
  assert.match(code, /^[A-HJ-KM-NP-Z2-9]{8}$/)
  assert.equal(code, 'AAAAAAAA')
})

test('manual input normalizes codes and keeps both slug token forms', () => {
  const lookup = normalizeGuestLookup('  k7m2 x9-qa  ')

  assert.equal(lookup.code, 'K7M2X9QA')
  assert.deepEqual(lookup.slugs, ['k7m2 x9-qa', 'k7m2x9qa'])
})

test('QR invitation URLs resolve the original token without changing its slug', () => {
  const lookup = normalizeGuestLookup('https://invite.example/?to=budi-santoso')

  assert.equal(lookup.code, 'BUDISANTOSO')
  assert.deepEqual(lookup.slugs, ['budi-santoso', 'budisantoso'])
})
