import type { CollectionConfig } from 'payload'

import { photoQualityOptions } from '../photoQuality'

export const Products: CollectionConfig = {
  slug: 'products',
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'slug', 'published'] },
  access: { read: ({ req }) => req.user ? true : { published: { equals: true } } },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'slug', type: 'text', required: true, unique: true,
      validate: (value: string | null | undefined) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value ?? '') || 'Use lowercase letters, digits and hyphens.' },
    { name: 'description', type: 'textarea', required: true },
    { name: 'materials', type: 'textarea' },
    { name: 'priceMinor', label: 'Price in kopecks (BYN)', type: 'number', required: true, min: 0,
      validate: (value: number | null | undefined) => Number.isSafeInteger(value) && Number(value) >= 0 || 'Enter a whole number of kopecks.' },
    {
      name: 'photoQuality', type: 'select', label: 'Photo quality', defaultValue: 'inherit',
      options: [{ label: 'Use site setting', value: 'inherit' }, ...photoQualityOptions],
      admin: { description: 'Applies to the collection cover and all photos in this product gallery.' },
    },
    {
      name: 'galleryLayout', type: 'select', defaultValue: 'editorial',
      options: [
        { label: 'Main photo with side details', value: 'editorial' },
        { label: 'Single main photo', value: 'single' },
      ],
      admin: { description: 'Arrange Images below in display order. The first is the cover; the next two are the desktop detail panels.' },
    },
    { name: 'images', type: 'upload', relationTo: 'media', filterOptions: { mimeType: { in: ['image/jpeg', 'image/png', 'image/webp'] } }, hasMany: true, required: true },
    { name: 'sizes', type: 'array', minRows: 1, required: true, fields: [
      { name: 'label', type: 'text', required: true },
      { name: 'available', type: 'checkbox', defaultValue: true },
    ] },
    { name: 'published', type: 'checkbox', defaultValue: false },
  ],
}
