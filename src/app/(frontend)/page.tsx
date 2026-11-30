import Image from 'next/image'
import Link from 'next/link'
import { cms, settings, photos, price } from '@/catalog'

export const dynamic = 'force-dynamic'

export default async function Catalog() {
  const [site, products] = await Promise.all([settings(), (await cms()).find({
    collection: 'products', overrideAccess: false, pagination: false, sort: '-createdAt',
  })])
  const count = products.docs.length
  return <main>
    <header className="masthead">
      <span className="wordmark">{site.name || 'Showroom'}</span>
      {(site.instagram || site.telegram || site.email) && <nav aria-label="Contact">
        {site.instagram && <a href={site.instagram}>Instagram</a>}
        {site.telegram && <a href={site.telegram}>Telegram</a>}
        {site.email && <a href={'mailto:' + site.email}>Email</a>}
      </nav>}
    </header>
    <div className="collection">
      <div className="collection-title">
        <h1>Collection</h1>
        {count > 0 && <p className="count">{count} {count === 1 ? 'piece' : 'pieces'}</p>}
      </div>
      {count === 0 ? <p className="empty">The collection is coming soon.</p> :
        <div className="grid">{products.docs.map((product, index) => {
          const photo = photos(product)[0]
          return <Link className="card" key={product.id} href={'/item/' + product.slug}>
            <div className="frame">{photo?.url && <Image src={photo.url} alt={photo.alt} fill
              loading={index === 0 ? 'eager' : 'lazy'}
              sizes={count === 1 ? '(max-width: 760px) 100vw, 55vw' : '(max-width: 550px) 100vw, (max-width: 760px) 50vw, 35vw'} />}</div>
            <div className="caption"><strong>{product.name}</strong><span>{price(product.priceMinor)}</span></div>
          </Link>
        })}</div>}
    </div>
  </main>
}
