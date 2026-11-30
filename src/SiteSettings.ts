import type { GlobalConfig } from 'payload'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  access: { read: () => true },
  fields: [
    { name: 'name', label: 'Showroom name', type: 'text' },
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
  ],
}
