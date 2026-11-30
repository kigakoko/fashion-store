import type { ReactNode } from 'react'
import './styles.css'

export const metadata = { title: 'Коллекция одежды' }
export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="ru"><body>{children}</body></html>
}
