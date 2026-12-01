import '@fontsource/jost/400.css'
import { SocialLinks } from '../SocialLinks'
import { photoProps, resolvePhotoQuality } from '@/photoQuality'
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
      <Link className="wordmark" href="/">{site.name || 'Showroom'}</Link>
      <SocialLinks site={site} />
    </header>
    <div className="collection">
      <div className="collection-title">
        <h1>{site.collectionTitle || 'Collection'}</h1>
        {site.collectionDescription && <p className="description">{site.collectionDescription}</p>}
        {count > 0 && <p className="count">{count} {count === 1 ? 'piece' : 'pieces'}</p>}
      </div>
      {count === 0 ? <p className="empty">The collection is coming soon.</p> :
        <div className="grid">{products.docs.map((product, index) => {
          const photo = photos(product)[0]
          return <Link className="card" key={product.id} href={'/item/' + product.slug}>
            <div className="frame">{photo?.url && <Image src={photo.url} alt={product.name} width={photo.width || 1200} height={photo.height || 1600} {...photoProps(resolvePhotoQuality(site.photoQuality, product.photoQuality))}
              loading={index === 0 ? 'eager' : 'lazy'}
              sizes={count === 1 ? '100vw' : count === 2 ? '(max-width: 550px) 100vw, 50vw' : '(max-width: 550px) 100vw, (max-width: 900px) 50vw, 33vw'} />}</div>
            <div className="caption"><strong>{product.name}</strong><span>{price(product.priceMinor)}</span></div>
          </Link>
        })}</div>}
    </div>
  </main>
}
