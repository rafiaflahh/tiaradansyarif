import type { Access, CollectionConfig } from 'payload'
import { generateUniqueGuestCode } from '../lib/guest-code'

const isPayloadAdmin: Access = ({ req }) => req.user?.collection === 'admins'

export const Guests: CollectionConfig = {
  slug: 'guests',
  hooks: {
    beforeValidate: [
      async ({ data, originalDoc, req }) => {
        if (!data) return data
        if (originalDoc?.code) {
          data.code = originalDoc.code
          return data
        }
        if (typeof data.code === 'string' && data.code.trim()) {
          data.code = data.code.trim().toUpperCase()
          return data
        }
        data.code = await generateUniqueGuestCode(req.payload)
        return data
      },
    ],
  },
  admin: {
    group: 'Wedding',
    useAsTitle: 'name',
    defaultColumns: ['name', 'code', 'slug', 'phone', 'category', 'isRedeemed', 'redeemedAt'],
  },
  access: {
    create: isPayloadAdmin,
    delete: isPayloadAdmin,
    read: isPayloadAdmin,
    update: isPayloadAdmin,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      minLength: 2,
      maxLength: 120,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: {
        description: 'Digunakan untuk URL undangan, contoh: ?to=budi-santoso',
      },
    },
    {
      name: 'code',
      type: 'text',
      unique: true,
      index: true,
      admin: {
        readOnly: true,
        position: 'sidebar',
        description: 'Kode check-in 8 karakter. Dibuat otomatis dan tidak mengubah token QR.',
      },
    },
    {
      name: 'phone',
      type: 'text',
      maxLength: 30,
    },
    {
      name: 'category',
      type: 'select',
      defaultValue: 'umum',
      options: [
        { label: 'Keluarga', value: 'keluarga' },
        { label: 'Teman', value: 'teman' },
        { label: 'Rekan Kerja', value: 'rekan_kerja' },
        { label: 'Umum', value: 'umum' },
      ],
    },
    {
      name: 'address',
      type: 'textarea',
      maxLength: 300,
    },
    {
      name: 'isRedeemed',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description: 'Centang jika QR/barcode tamu sudah ditukar saat acara.',
      },
    },
    {
      name: 'redeemedAt',
      type: 'date',
      admin: {
        description: 'Waktu QR/barcode ditukar.',
      },
    },
  ],
  timestamps: true,
}

