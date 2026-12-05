import type { Access, CollectionConfig } from 'payload'

const isPayloadAdmin: Access = ({ req }) => req.user?.collection === 'admins'

export const Rsvps: CollectionConfig = {
  slug: 'rsvps',
  admin: {
    group: 'Wedding',
    useAsTitle: 'name',
    defaultColumns: ['name', 'attendance', 'guestCount', 'createdAt'],
  },
  access: {
    create: () => true,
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
      maxLength: 80,
    },
    {
      name: 'guestCount',
      type: 'number',
      required: true,
      min: 1,
      max: 10,
    },
    {
      name: 'attendance',
      type: 'select',
      required: true,
      options: [
        { label: 'Joyfully attending', value: 'attending' },
        { label: 'Regretfully declining', value: 'declined' },
      ],
    },
    {
      name: 'message',
      type: 'textarea',
      maxLength: 500,
    },
    {
      name: 'dietaryRestrictions',
      type: 'textarea',
      maxLength: 300,
      admin: {
        description: 'Private guest information. Never shown in the guestbook.',
      },
    },
  ],
  timestamps: true,
}
