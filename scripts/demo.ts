import { getPayload } from 'payload'
import config from '@payload-config'
import sharp from 'sharp'

if (process.env.NODE_ENV === 'production') throw new Error('Demo data is for development only.')
const db = await getPayload({ config })
const slug = 'demo-jacket'
try {
  const existing = await db.find({ collection: 'products', where: { slug: { equals: slug } }, limit: 1 })
  if (!existing.totalDocs) {
    const drawing = '<svg width="720" height="900" xmlns="http://www.w3.org/2000/svg"><rect width="720" height="900" fill="#dbdad5"/><g fill="#373735" stroke="#1b1b19" stroke-width="4" stroke-linejoin="round"><path d="M288 195 190 242 98 600 173 625 238 438 223 720 497 720 482 438 547 625 622 600 530 242 432 195 397 177 323 177Z"/><path d="M323 177 360 254 397 177 M360 254v466 M254 519l58-12 M408 507l58 12" fill="none"/></g><text x="40" y="850" font-family="sans-serif" font-size="26">DEMO / JACKET</text></svg>'
    const buffer = await sharp(Buffer.from(drawing)).png().toBuffer()
    const image = await db.create({ collection: 'media', data: { alt: 'Line drawing of the demo jacket', visible: true },
      file: { name: 'demo-jacket.png', mimetype: 'image/png', data: buffer, size: buffer.length } })
    await db.create({ collection: 'products', data: {
      name: 'Demo jacket', slug, description: 'Sample item for the showroom catalog. The illustration, price and sizes are for demonstration only.',
      priceMinor: 12000, images: [image.id], sizes: [{ label: 'M', available: true }, { label: 'L', available: false }], published: true,
    } })
  }
} finally {
  await db.destroy()
}
