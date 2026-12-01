'use client'

import { photoProps, type PhotoQuality } from '@/photoQuality'
import Image from 'next/image'
import { useState } from 'react'

type Photo = { id: number; url: string; alt: string; width: number; height: number }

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
      <div className="lead-photo" key={active.id}><Image src={active.url} alt={active.alt} width={active.width} height={active.height} {...photoProps(quality)} sizes="(max-width: 760px) 100vw, 48vw" loading="eager" /></div>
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
