import { NextResponse } from 'next/server'

import { createHash } from 'node:crypto'
import { cms, productBySlug } from '@/catalog'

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
    return fail('Некорректный формат заявки.', 415)
  }
  const input = await request.json().catch(() => null)
  if (!input || typeof input.slug !== 'string' || input.slug.length > 200) return fail('Проверьте выбранную вещь.')
  const { slug } = input
  const channel = input.channel
  const value = input.contact
  const sizeId = input.size
  if (typeof value !== 'string' || value.length > 254 || typeof sizeId !== 'string') {
    return fail('Проверьте размер и контакт.')
  }
  let contact = value.trim()
  if (channel === 'phone') {
    contact = contact.replace(/[\s()-]/g, '')
    if (!/^\+?[0-9]{7,15}$/.test(contact)) return fail('Проверьте номер телефона.')
  } else if (channel === 'telegram') {
    if (!/^@?[a-zA-Z0-9_]{5,32}$/.test(contact)) return fail('Введите имя пользователя Telegram, например @username.')
    contact = '@' + contact.replace(/^@/, '')
  } else if (channel === 'email') {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)) return fail('Проверьте адрес электронной почты.')
  } else {
    return fail('Выберите способ связи.')
  }
  if (!allowSubmission(contact)) return fail('Слишком много попыток. Попробуйте через минуту.', 429)
  try {
    const product = await productBySlug(slug)
    const size = product?.sizes.find(row => row.id === sizeId && row.available)
    if (!size) return fail('Этот размер больше недоступен. Обновите страницу.')
    // Anonymous writes are allowed only here, after checking the published product and size.
    await (await cms()).create({ collection: 'inquiries', overrideAccess: true,
      data: { product: product.id, size: size.label, channel, contact } })
    return NextResponse.json({ sent: true, message: 'Заявка сохранена. Продавец свяжется с вами для уточнения деталей.' }, { status: 201 })
  } catch {
    return fail('Не удалось сохранить заявку. Попробуйте ещё раз.', 503)
  }
}
