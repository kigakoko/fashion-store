'use client'

import { photoProps, type PhotoQuality } from '@/photoQuality'
import Image from 'next/image'
import { useRef, useState } from 'react'

type Photo = { id: number; url: string; alt: string; width: number; height: number }

function ZoomPhoto({ photo, quality }: { photo: Photo; quality: PhotoQuality }) {
  const [zoomed, setZoomed] = useState(false)
  const moved = useRef(false)
  const start = useRef({ x: 0, y: 0 })
  const focusPoint = (button: HTMLButtonElement, x: number, y: number) => {
    const rect = button.getBoundingClientRect()
    button.style.setProperty('--zoom-x', Math.max(0, Math.min(100, 100 * (x - rect.left) / rect.width)) + '%')
    button.style.setProperty('--zoom-y', Math.max(0, Math.min(100, 100 * (y - rect.top) / rect.height)) + '%')
  }
  return <button type="button" className="zoom-photo" aria-label="Magnify photo" aria-pressed={zoomed}
    onPointerDown={event => {
      start.current = { x: event.clientX, y: event.clientY }
      moved.current = false
      focusPoint(event.currentTarget, event.clientX, event.clientY)
    }}
    onPointerMove={event => {
      if (!zoomed) return
      if (event.buttons && Math.hypot(event.clientX - start.current.x, event.clientY - start.current.y) > 5) moved.current = true
      focusPoint(event.currentTarget, event.clientX, event.clientY)
    }}
    onClick={event => {
      if (event.detail === 0) {
        event.currentTarget.style.removeProperty('--zoom-x')
        event.currentTarget.style.removeProperty('--zoom-y')
      } else if (moved.current) return
      setZoomed(!zoomed)
    }}
    onKeyDown={event => { if (event.key === 'Escape') setZoomed(false) }}>
    <Image src={photo.url} alt={photo.alt} width={photo.width} height={photo.height} draggable={false}
      {...photoProps(quality)} sizes={zoomed ? '(max-width: 760px) 200vw, 120vw' : '(max-width: 760px) 100vw, 60vw'} loading="eager" />
    <span className="zoom-badge" aria-hidden="true">{zoomed ? '−' : '+ 2×'}</span>
  </button>
}
export function ItemGallery({ photos, layout, quality }: { photos: Photo[]; quality: PhotoQuality; layout: 'single' | 'editorial' }) {
  const [selected, setSelected] = useState(0)
  const index = selected < photos.length ? selected : 0
  const active = photos[index]
  if (!active) return <div className="gallery" />
  const details = layout === 'editorial' ? photos.filter((_, position) => position !== index).slice(0, 2) : []
  const step = (direction: number) => setSelected((index + direction + photos.length) % photos.length)
  return <div className="gallery photo-layout">
    {photos.length > 1 && <div className="thumbs" role="group" aria-label="Product photos">
      {photos.map((photo, position) => <button key={photo.id} type="button" onClick={() => setSelected(position)}
        aria-label={'Show photo ' + (position + 1)} aria-pressed={position === index}>
        <Image src={photo.url} alt="" fill {...photoProps(quality, true)} sizes="72px" />
      </button>)}
    </div>}
    <div className="spread">
      <div className="lead-photo" key={active.id}><ZoomPhoto photo={active} quality={quality} /></div>
      {details.length > 0 && <div className="side-photos">{details.map(photo => <button key={photo.id} type="button"
        onClick={() => setSelected(photos.indexOf(photo))} aria-label={'View detail: ' + photo.alt}>
        <Image src={photo.url} alt="" width={photo.width} height={photo.height} {...photoProps(quality)} sizes="20vw" />
      </button>)}</div>}
    </div>
    {photos.length > 1 && <div className="photo-controls">
      <span aria-live="polite">{String(index + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}</span>
      <button type="button" aria-label="Previous photo" onClick={() => step(-1)}>‹</button>
      <button type="button" aria-label="Next photo" onClick={() => step(1)}>›</button>
    </div>}
  </div>
}
