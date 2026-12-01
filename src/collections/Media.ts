import type { CollectionConfig } from 'payload'

export const Media: CollectionConfig = {
  slug: 'media',
  access: { read: ({ req }) => req.user ? true : { visible: { equals: true } } },
  fields: [
    { name: 'alt', type: 'text', admin: { hidden: true } },
    { name: 'visible', label: 'Allow public access to this file', type: 'checkbox', defaultValue: true, admin: { condition: (_data, _siblingData, { operation }) => operation === 'update' } },
  ],
  upload: { staticDir: 'media', mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm'] },
}
