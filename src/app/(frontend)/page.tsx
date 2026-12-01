import { photoProps, resolvePhotoQuality } from '@/photoQuality'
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
      ? [{ id: file.id, url: file.url, alt: file.alt || '', width: file.width, height: file.height, video: file.mimeType?.startsWith('video/') }]
      : [])
  const layout = site.homeLayout ?? 'stack'
  return <main className="home">
    <header className="home-header">
      <h1>{site.name || 'Showroom'}</h1>
      <Link className="enter-collection" href="/collection">View collection</Link>
    </header>
    <SocialLinks site={site} />
    <div className="home-gallery" data-layout={layout}>
      {assets.length ? assets.map((asset, index) => <div className="home-frame" key={asset.id}>
        {asset.video
          ? <video src={asset.url} aria-label={asset.alt || 'Showroom video'} controls playsInline preload="metadata" />
          : <Image src={asset.url} alt={asset.alt} width={asset.width || 1600} height={asset.height || 1000} {...photoProps(resolvePhotoQuality(site.photoQuality))}
              sizes={assets.length === 1 || layout === 'stack' || (layout === 'cover' && index === 0)
                ? '100vw' : '(max-width: 760px) 100vw, 50vw'} loading={index === 0 ? 'eager' : 'lazy'} />}
      </div>) : <div className="home-frame">
        <Image src="/fabric-study.webp" alt="Sculptural folds of charcoal twill in side light" width={1536} height={1024} sizes="100vw" loading="eager" unoptimized />
      </div>}
    </div>
  </main>
}
