import nodemailer from 'nodemailer'
import type { Inquiry, SiteSetting } from './payload-types'

async function sendEmail(to: string, subject: string, text: string) {
  const { SMTP_HOST: host, SMTP_FROM: from, SMTP_USER: user, SMTP_PASSWORD: pass } = process.env
  if (!host || !from) throw new Error('Missing SMTP configuration')
  const port = Number(process.env.SMTP_PORT || 587)
  const transport = nodemailer.createTransport({
    host, port, secure: port === 465, requireTLS: port !== 465,
    auth: user ? { user, pass } : undefined,
    connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 10000,
  })
  await transport.sendMail({ from, to: { name: '', address: to }, subject, text })
}

async function sendTelegram(chatId: string, text: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN
  if (!token) throw new Error('Missing bot token')
  const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text, link_preview_options: { is_disabled: true } }),
    signal: AbortSignal.timeout(10000), redirect: 'error',
  })
  if (!response.ok || !(await response.json()).ok) throw new Error('Telegram delivery failed')
}

export async function notifySeller(settings: SiteSetting['notifications'], inquiry: Inquiry, productName: string) {
  const subject = `New showroom inquiry #${inquiry.id}`
  const message = [subject, `Item: ${productName.slice(0, 1000)}`, `Size: ${inquiry.size.slice(0, 500)}`,
    `Contact (${inquiry.channel}): ${inquiry.contact}`].join('\n')
  const deliveries = []
  if (settings?.emailEnabled && settings.recipient) deliveries.push(sendEmail(settings.recipient, subject, message))
  if (settings?.telegramEnabled && settings.chatId) deliveries.push(sendTelegram(settings.chatId, message))
  const results = await Promise.allSettled(deliveries)
  if (results.some(result => result.status === 'rejected')) throw new Error('Seller notification delivery failed')
}
