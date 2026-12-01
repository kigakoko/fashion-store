import { NextResponse } from 'next/server'

import { createHash } from 'node:crypto'
import { cms, productBySlug } from '@/catalog'
import { notifySeller } from '@/notifySeller'

// The showroom runs in one Node process. Keep only hashes in this short-lived counter.
const counts = new Map<string, number>()
let windowEnds = 0
let total = 0

function allowSubmission(contact: string) {
  if (Date.now() >= windowEnds) {
    counts.clear()
    total = 0
    windowEnds = Date.now() + 60_000
  }
  const key = createHash('sha256').update(contact.toLowerCase()).digest('hex')
  const count = counts.get(key) ?? 0
  if (count >= 3 || total >= 60) return false
  counts.set(key, count + 1)
  total++
  return true
}

export async function POST(request: Request) {
  const fail = (message: string, status = 400) => NextResponse.json({ sent: false, message }, { status })
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') {
    return fail('Invalid inquiry format.', 415)
  }
  const input = await request.json().catch(() => null)
  if (!input || typeof input.slug !== 'string' || input.slug.length > 200) return fail('Check the selected item.')
  const { slug } = input
  const channel = input.channel
  const value = input.contact
  const sizeId = input.size
  if (typeof value !== 'string' || value.length > 254 || typeof sizeId !== 'string') {
    return fail('Check your size and contact details.')
  }
  let contact = value.trim()
  if (channel === 'phone') {
    contact = contact.replace(/[\s()-]/g, '')
    if (!/^\+?[0-9]{7,15}$/.test(contact)) return fail('Enter a valid phone number.')
  } else if (channel === 'telegram') {
    if (!/^@?[a-zA-Z0-9_]{5,32}$/.test(contact)) return fail('Enter your Telegram username, for example @username.')
    contact = '@' + contact.replace(/^@/, '')
  } else if (channel === 'email') {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)) return fail('Enter a valid email address.')
  } else {
    return fail('Choose a contact method.')
  }
  if (!allowSubmission(contact)) return fail('Too many attempts. Try again in a minute.', 429)
  try {
    const product = await productBySlug(slug)
    const size = product?.sizes.find(row => row.id === sizeId && row.available)
    if (!size) return fail('This size is no longer available. Refresh the page to see the available sizes.')
    // Anonymous writes are allowed only here, after checking the published product and size.
    const payload = await cms()
    const inquiry = await payload.create({ collection: 'inquiries', overrideAccess: true,
      data: { product: product.id, size: size.label, channel, contact } })
    try {
      const { notifications } = await payload.findGlobal({ slug: 'site-settings', overrideAccess: true, depth: 0, select: { notifications: true } })
      await notifySeller(notifications, inquiry, product.name)
    } catch {
      payload.logger.error(`Could not process seller notifications for inquiry #${inquiry.id}.`)
    }
    return NextResponse.json({ sent: true, message: 'Inquiry received. The seller will contact you to confirm the details.' }, { status: 201 })
  } catch {
    return fail('We couldn’t save your inquiry. Please try again.', 503)
  }
}
