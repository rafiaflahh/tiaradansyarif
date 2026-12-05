import path from 'path'
import { buildConfig } from 'payload'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { en as adminLanguage } from '@payloadcms/translations/languages/en'
import { fileURLToPath } from 'url'
import { Admins } from './collections/Admins'
import { Media } from './collections/Media'
import { Folders } from './collections/Folders'
import { Tags } from './collections/Tags'
import { Rsvps } from './collections/Rsvps'
import { GuestWishes } from './collections/GuestWishes'
import { Guests } from './collections/Guests'
import { migrations } from './migrations'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Admins.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    components: {
      afterNavLinks: ['@/components/BarcodeNavLink#BarcodeNavLink'],
    },
  },
  i18n: {
    fallbackLanguage: 'en',
    supportedLanguages: { en: adminLanguage },
  },
  collections: [Admins, Media, Folders, Tags, Rsvps, GuestWishes, Guests],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || 'change-me-payload-secret',
  db: sqliteAdapter({
    client: {
      url: process.env.DATABASE_URI || 'file:./wedding-invitation.db',
    },
    push: true,
    prodMigrations: migrations,
  }),
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
})
