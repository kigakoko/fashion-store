import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'
import type { Media, Product } from './payload-types'

export const cms = cache(() => getPayload({ config }))
export const settings = cache(async () => (await cms()).findGlobal({ slug: 'site-settings', overrideAccess: false }))
export const productBySlug = cache(async (slug: string) => {
  const result = await (await cms()).find({ collection: 'products', where: { slug: { equals: slug } }, limit: 1, overrideAccess: false })
  return result.docs[0]
})
export const price = (minor: number) => new Intl.NumberFormat('ru-BY', { style: 'currency', currency: 'BYN' }).format(minor / 100)
export const photos = (product: Product) => product.images.filter((image): image is Media => typeof image === 'object' && !!image?.url)
