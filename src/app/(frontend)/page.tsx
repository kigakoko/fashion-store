import Image from 'next/image'
import Link from 'next/link'
import { cms, settings, photos, price } from '@/catalog'

export const dynamic = 'force-dynamic'
export default async function Catalog() {
  const [site, products] = await Promise.all([settings(), (await cms()).find({
    collection: 'products', overrideAccess: false, pagination: false, sort: '-createdAt',
  })])
  return <main>
    <header><span>{site.name || 'Showroom'}</span><nav aria-label="Contact">
      {site.instagram && <a href={site.instagram}>Instagram</a>}
      {site.telegram && <a href={site.telegram}>Telegram</a>}
      {site.email && <a href={'mailto:' + site.email}>Email</a>}
    </nav></header>
    <h1>Collection</h1>
    {products.docs.length === 0 && <p className="empty">The collection is coming soon.</p>}
    <div className="grid">{products.docs.map(product => {
      const photo = photos(product)[0]
      return <Link className="card" key={product.id} href={'/item/' + product.slug}>
        <div className="frame">{photo?.url && <Image src={photo.url} alt={photo.alt} fill sizes="(max-width: 700px) 100vw, 33vw" />}</div>
        <div className="caption"><strong>{product.name}</strong><span>{price(product.priceMinor)}</span></div>
      </Link>
    })}</div>
  </main>
}
