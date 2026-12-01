import { InquiryForm } from '../../InquiryForm'
import Link from 'next/link'
import { resolvePhotoQuality } from '@/photoQuality'
import { ItemGallery } from './ItemGallery'
import { notFound } from 'next/navigation'
import { productBySlug, settings, photos, price } from '@/catalog'

type Props = { params: Promise<{ slug: string }> }
export const dynamic = 'force-dynamic'
export async function generateMetadata({ params }: Props) {
  const product = await productBySlug((await params).slug)
  if (!product) return {}
  return { title: product.name, description: product.description }
}
export default async function Item({ params }: Props) {
  const [product, site] = await Promise.all([productBySlug((await params).slug), settings()])
  if (!product) notFound()
  const contact = site.telegram || (site.email && 'mailto:' + site.email) || site.instagram
  return <main><header className="masthead"><Link className="wordmark" href="/">{site.name || 'Showroom'}</Link><Link href="/collection">Back to collection</Link></header><article>
    <ItemGallery quality={resolvePhotoQuality(site.photoQuality, product.photoQuality)} layout={product.galleryLayout ?? 'editorial'} photos={photos(product).map(photo => ({
      id: photo.id, url: photo.url!, alt: photo.alt || product.name, width: photo.width || 1200, height: photo.height || 1600,
    }))} />
    <section><h1>{product.name}</h1><p className="item-price">{price(product.priceMinor)}</p>
      <InquiryForm slug={product.slug} sizes={product.sizes.flatMap(row => row.id ? [{ id: row.id, label: row.label, available: !!row.available }] : [])} />
      <details className="item-description"><summary>Description</summary><p className="description">{product.description}</p></details>
      {product.materials && <details className="item-description"><summary>Materials</summary><p className="description">{product.materials}</p></details>}
      {contact && <a className="secondary-link" href={contact}>Contact the seller</a>}
    </section>
  </article></main>
}
