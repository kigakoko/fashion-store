import type { CollectionConfig } from 'payload'

export const Inquiries: CollectionConfig = {
  slug: 'inquiries',
  admin: { defaultColumns: ['product', 'size', 'channel', 'createdAt'] },
  access: {
    read: ({ req }) => Boolean(req.user),
    create: () => false,
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    { name: 'product', type: 'relationship', relationTo: 'products', required: true },
    { name: 'size', type: 'text', required: true },
    { name: 'channel', type: 'select', required: true, options: ['telegram', 'phone', 'email'] },
    { name: 'contact', type: 'text', required: true, maxLength: 254 },
  ],
}
