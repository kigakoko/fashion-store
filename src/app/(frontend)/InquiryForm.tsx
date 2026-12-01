'use client'

import { useActionState, useState } from 'react'


const channels = {
  telegram: { label: 'Telegram', placeholder: '@username', type: 'text' },
  phone: { label: 'Phone', placeholder: '+375…', type: 'tel' },
  email: { label: 'Email', placeholder: 'name@example.com', type: 'email' },
} as const

export function InquiryForm({ slug, sizes }: { slug: string; sizes: { id: string; label: string; available: boolean }[] }) {
  const [channel, setChannel] = useState<keyof typeof channels>('telegram')
  const [contact, setContact] = useState('')
  const [size, setSize] = useState(sizes.find(row => row.available)?.id ?? '')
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
      return { sent: false, message: 'We couldn’t send your inquiry. Check your connection and try again.' }
    }
  }, { sent: false, message: '' })
  if (!sizes.some(row => row.available)) return <p>Out of stock</p>
  if (result.sent) return <p role="status">{result.message}</p>
  return <form className="inquiry" action={action}>
    <fieldset className="size-options"><legend>Size</legend>
      {sizes.map(row => <label key={row.id}>
        <input type="radio" name="size" value={row.id} disabled={!row.available} checked={size === row.id}
          onChange={() => setSize(row.id)} aria-label={row.available ? row.label : row.label + ' — out of stock'} />
        <span>{row.label}</span>
      </label>)}
    </fieldset>
    <label>Contact method<select name="channel" value={channel} onChange={e => {
      setChannel(e.target.value as keyof typeof channels)
      setContact('')
    }}>{Object.entries(channels).map(([key, info]) => <option key={key} value={key}>{info.label}</option>)}</select></label>
    <label>Contact details<input name="contact" type={channels[channel].type} required maxLength={254}
      placeholder={channels[channel].placeholder} value={contact} onChange={e => setContact(e.target.value)} /></label>
    <button className="cta" disabled={pending}>{pending ? 'Sending…' : 'Send inquiry'}</button>
    {result.message && <p role="alert">{result.message}</p>}
  </form>
}
