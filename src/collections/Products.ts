import type { CollectionConfig } from 'payload'

export const Products: CollectionConfig = {
  slug: 'products',
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'slug', 'published'] },
  access: { read: ({ req }) => req.user ? true : { published: { equals: true } } },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'slug', type: 'text', required: true, unique: true,
      validate: (value: string | null | undefined) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value ?? '') || 'Use lowercase letters, digits and hyphens.' },
    { name: 'description', type: 'textarea', required: true },
    { name: 'priceMinor', label: 'Price in kopecks (BYN)', type: 'number', required: true, min: 0,
      validate: (value: number | null | undefined) => Number.isSafeInteger(value) && Number(value) >= 0 || 'Enter a whole number of kopecks.' },
    { name: 'images', type: 'upload', relationTo: 'media', filterOptions: { mimeType: { in: ['image/jpeg', 'image/png', 'image/webp'] } }, hasMany: true, required: true },
    { name: 'sizes', type: 'array', minRows: 1, required: true, fields: [
      { name: 'label', type: 'text', required: true },
      { name: 'available', type: 'checkbox', defaultValue: true },
    ] },
    { name: 'published', type: 'checkbox', defaultValue: false },
  ],
}
