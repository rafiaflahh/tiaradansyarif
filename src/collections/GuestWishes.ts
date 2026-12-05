import type { Access, CollectionConfig, FieldAccess } from 'payload'

const isPayloadAdmin: Access = ({ req }) => req.user?.collection === 'admins'
const isPayloadAdminField: FieldAccess = ({ req }) => req.user?.collection === 'admins'

export const GuestWishes: CollectionConfig = {
  slug: 'guest-wishes',
  admin: {
    group: 'Wedding',
    useAsTitle: 'name',
    defaultColumns: ['name', 'approved', 'createdAt'],
  },
  access: {
    create: () => true,
    delete: isPayloadAdmin,
    read: ({ req }) =>
      req.user?.collection === 'admins'
        ? true
        : {
            approved: {
              equals: true,
            },
          },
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
      name: 'message',
      type: 'textarea',
      required: true,
      minLength: 2,
      maxLength: 500,
    },
    {
      name: 'approved',
      type: 'checkbox',
      defaultValue: true,
      access: {
        create: () => false,
        update: isPayloadAdminField,
      },
      admin: {
        description: 'Only approved wishes appear publicly.',
        position: 'sidebar',
      },
    },
  ],
  timestamps: true,
}
