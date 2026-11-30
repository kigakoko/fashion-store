'use client'

import { useActionState, useState } from 'react'


const channels = {
  telegram: { label: 'Telegram', placeholder: '@username', type: 'text' },
  phone: { label: 'Телефон', placeholder: '+375…', type: 'tel' },
  email: { label: 'Email', placeholder: 'name@example.com', type: 'email' },
} as const

export function InquiryForm({ slug, sizes }: { slug: string; sizes: { id: string; label: string }[] }) {
  const [channel, setChannel] = useState<keyof typeof channels>('telegram')
  const [contact, setContact] = useState('')
  const [size, setSize] = useState(sizes[0]?.id ?? '')
  const [result, action, pending] = useActionState(async () => {
    try {
      const response = await fetch('/api/inquiries/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug, size, channel, contact }),
      })
      const data = await response.json()
      return { sent: response.ok && data.sent === true, message: String(data.message) }
    } catch {
      return { sent: false, message: 'Не удалось отправить заявку. Проверьте соединение и попробуйте ещё раз.' }
    }
  }, { sent: false, message: '' })
  if (!sizes.length) return null
  if (result.sent) return <p role="status">{result.message}</p>
  return <form className="inquiry" action={action}>
    <h2>Заявка на вещь</h2>
    <label>Размер<select name="size" value={size} onChange={e => setSize(e.target.value)} required>
      {sizes.map(row => <option key={row.id} value={row.id}>{row.label}</option>)}
    </select></label>
    <label>Способ связи<select name="channel" value={channel} onChange={e => {
      setChannel(e.target.value as keyof typeof channels)
      setContact('')
    }}>{Object.entries(channels).map(([key, info]) => <option key={key} value={key}>{info.label}</option>)}</select></label>
    <label>Ваш контакт<input name="contact" type={channels[channel].type} required maxLength={254}
      placeholder={channels[channel].placeholder} value={contact} onChange={e => setContact(e.target.value)} /></label>
    <button className="cta" disabled={pending}>{pending ? 'Отправляем…' : 'Отправить заявку'}</button>
    {result.message && <p role="alert">{result.message}</p>}
  </form>
}
