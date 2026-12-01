import type { CollectionConfig } from 'payload'

export const Media: CollectionConfig = {
  slug: 'media',
  access: { read: ({ req }) => req.user ? true : { visible: { equals: true } } },
  fields: [
    { name: 'alt', type: 'text', required: true },
    { name: 'visible', label: 'Allow public access to this file', type: 'checkbox', defaultValue: false },
  ],
  upload: { staticDir: 'media', mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm'] },
}
