import { getPayload } from 'payload'
import config from '@payload-config'
import { generateUniqueGuestCode } from '../lib/guest-code'

const applyChanges = process.argv.includes('--apply')
const payload = await getPayload({ config: await config })
let scanned = 0
let missing = 0
let updated = 0
let page = 1

try {
  while (true) {
    const result = await payload.find({
      collection: 'guests',
      depth: 0,
      limit: 100,
      page,
      sort: 'id',
      overrideAccess: true,
    })

    for (const guest of result.docs) {
      scanned += 1
      if (guest.code) continue

      missing += 1
      if (applyChanges) {
        const code = await generateUniqueGuestCode(payload)
        await payload.update({
          collection: 'guests',
          id: guest.id,
          data: { code },
          overrideAccess: true,
        })
        updated += 1
      }
    }

    if (!result.hasNextPage) break
    page += 1
  }

  const mode = applyChanges ? `updated ${updated}` : 'dry-run; no changes written'
  console.info(`Guest code backfill: scanned ${scanned}, missing ${missing}, ${mode}.`)
} finally {
  await payload.destroy()
}
