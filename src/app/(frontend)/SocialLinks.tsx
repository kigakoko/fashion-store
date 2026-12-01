import type { SiteSetting } from '@/payload-types'

export function SocialLinks({ site }: { site: SiteSetting }) {
  const links = [
    ...(site.instagram ? [{ label: 'Instagram', url: site.instagram }] : []),
    ...(site.telegram ? [{ label: 'Telegram', url: site.telegram }] : []),
    ...(site.email ? [{ label: 'Email', url: 'mailto:' + site.email }] : []),
    ...(site.socialLinks ?? []),
  ]
  if (!links.length) return null
  return <nav className="social-links" aria-label="Contact and social links">
    {links.map((link, index) => <a key={index} href={link.url}>{link.label}</a>)}
  </nav>
}
