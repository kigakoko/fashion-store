import { InquiryForm } from '../../InquiryForm'
import Link from 'next/link'
import Image from 'next/image'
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
    <div className="gallery">{photos(product).map(photo => <div className="frame" key={photo.id}>
      <Image src={photo.url!} alt={photo.alt} fill sizes="(max-width: 700px) 100vw, 55vw" />
    </div>)}</div>
    <section><h1>{product.name}</h1><p className="item-price">{price(product.priceMinor)}</p>
      <p className="description">{product.description}</p><h2>Sizes</h2>
      <ul className="sizes">{product.sizes.map(size => <li key={size.id}>{size.label}<span>{size.available ? 'In stock' : 'Out of stock'}</span></li>)}</ul>
      <InquiryForm slug={product.slug} sizes={product.sizes.flatMap(row => row.available && row.id ? [{ id: row.id, label: row.label }] : [])} />
      {contact && <a className="secondary-link" href={contact}>Contact the seller</a>}
    </section>
  </article></main>
}
