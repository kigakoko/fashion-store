import type { GlobalConfig } from 'payload'

import { photoQualityOptions } from './photoQuality'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  access: { read: () => true },
  fields: [
    { name: 'name', label: 'Showroom name', type: 'text' },
    { name: 'collectionTitle', label: 'Collection title', type: 'text', defaultValue: 'Collection' },
    { name: 'collectionDescription', label: 'Collection description', type: 'textarea' },
    {
      name: 'notifications', type: 'group', label: 'Seller notifications',
      access: { read: ({ req }) => Boolean(req.user) },
      fields: [
        { name: 'emailEnabled', type: 'checkbox', label: 'Send inquiries by email', defaultValue: false,
          validate: value => !value || Boolean(process.env.SMTP_HOST && process.env.SMTP_FROM) || 'Configure SMTP_HOST and SMTP_FROM on the server first.' },
        { name: 'recipient', type: 'email', label: 'Notification email address', required: true,
          admin: { condition: (_, siblings) => Boolean(siblings.emailEnabled) } },
        { name: 'telegramEnabled', type: 'checkbox', label: 'Send inquiries via Telegram', defaultValue: false,
          validate: value => !value || Boolean(process.env.TELEGRAM_BOT_TOKEN) || 'Configure TELEGRAM_BOT_TOKEN on the server first.' },
        { name: 'chatId', type: 'text', label: 'Telegram chat ID', required: true,
          admin: { condition: (_, siblings) => Boolean(siblings.telegramEnabled), description: 'Start a chat with the bot before enabling notifications.' },
          validate: (value: string | null | undefined) => /^-?[1-9]\d*$/.test(value ?? '') || 'Enter the numeric Telegram chat ID.' },
      ],
    },
    { name: 'email', type: 'email' },
    ...(['instagram', 'telegram'] as const).map(name => ({
      name, type: 'text' as const,
      validate: (value: string | null | undefined) => {
        if (!value) return true
        try {
          const url = new URL(value)
          const hosts = name === 'telegram' ? ['t.me'] : ['instagram.com', 'www.instagram.com']
          return url.protocol === 'https:' && hosts.includes(url.hostname) || 'Enter the full HTTPS profile URL.'
        } catch { return 'Enter the full HTTPS profile URL.' }
      },
    })),
    {
      name: 'socialLinks', type: 'array', label: 'Additional social links',
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'url', type: 'text', required: true, validate: (value: string | null | undefined) => {
          try { if (new URL(value ?? '').protocol === 'https:') return true } catch {}
          return 'Enter a full HTTPS URL.'
        } },
      ],
    },
    {
      name: 'photoQuality', type: 'select', label: 'Photo quality', defaultValue: 'high',
      options: photoQualityOptions,
      admin: { description: 'Default for uploaded photos across the showroom. Original serves the uploaded file at full resolution, including thumbnails.' },
    },
    {
      name: 'homeLayout', label: 'Homepage media layout', type: 'select', defaultValue: 'stack',
      options: [
        { label: 'Full-width stack', value: 'stack' },
        { label: 'Two-column grid', value: 'grid' },
        { label: 'Full-width cover, then grid', value: 'cover' },
      ],
      admin: { description: 'Applies to both photos and videos. On phones, all files appear in a single column.' },
    },
    {
      name: 'homeMedia', type: 'upload', relationTo: 'media', hasMany: true,
      label: 'Homepage photos and videos',
      admin: {
        description: 'Select or upload photos, MP4 or WebM videos. New uploads are public by default.',
        components: { afterInput: ['/admin/HomeMediaPreview#HomeMediaPreview'] },
      },
    },
  ],
}
