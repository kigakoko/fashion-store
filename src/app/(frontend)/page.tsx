import Image from 'next/image'
import Link from 'next/link'
import { settings } from '@/catalog'
import { SocialLinks } from './SocialLinks'

export const dynamic = 'force-dynamic'

export async function generateMetadata() {
  const site = await settings()
  return { title: site.name || 'Showroom' }
}

export default async function Home() {
  const site = await settings()
  const assets = (site.homeMedia ?? []).flatMap(file =>
    typeof file === 'object' && file?.visible && file.url
      ? [{ id: file.id, url: file.url, alt: file.alt, video: file.mimeType?.startsWith('video/') }]
      : [])
  return <main className="home">
    <header className="home-header">
      <h1>{site.name || 'Showroom'}</h1>
      <Link className="enter-collection" href="/collection">View collection</Link>
    </header>
    <SocialLinks site={site} />
    <div className="home-gallery">
      {assets.length ? assets.map((asset, index) => <div className="home-frame" key={asset.id}>
        {asset.video
          ? <video src={asset.url} aria-label={asset.alt} controls playsInline preload="metadata" />
          : <Image src={asset.url} alt={asset.alt} fill sizes="100vw" loading={index === 0 ? 'eager' : 'lazy'} />}
      </div>) : <div className="home-frame">
        <Image src="/fabric-study.webp" alt="Sculptural folds of charcoal twill in side light" fill sizes="100vw" loading="eager" unoptimized />
      </div>}
    </div>
  </main>
}
