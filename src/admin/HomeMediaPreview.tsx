'use client'

import Image from 'next/image'
import {
  DraggableSortable, DraggableSortableItem, useForm, useFormFields,
  useFormProcessing, usePayloadAPI,
} from '@payloadcms/ui'
import type { Media } from '@/payload-types'
import styles from './HomeMediaPreview.module.css'

function MediaTile({ id }: { id: number }) {
  const [{ data, isError }] = usePayloadAPI('/api/media/' + id, { initialParams: { depth: 0 } })
  const media: Partial<Media> = data
  return <>
    {media.url && (media.mimeType?.startsWith('video/')
      ? <video src={media.url} muted playsInline preload="metadata" />
      : <Image src={media.url} alt="" width={media.width || 1200} height={media.height || 800} sizes="320px" unoptimized draggable={false} />)}
    <span className={styles.caption}>
      {isError ? 'Preview unavailable' : media.filename || 'Loading…'}
      {media.visible === false && ' · Private'}
    </span>
  </>
}

export function HomeMediaPreview({ readOnly }: { readOnly?: boolean }) {
  const value = useFormFields(([fields]) => fields.homeMedia?.value) as number[] | undefined
  const layout = useFormFields(([fields]) => fields.homeLayout?.value) as string | undefined
  const { dispatchFields, setModified } = useForm()
  const processing = useFormProcessing()
  if (!value?.length) return null
  return <section className={styles.editor} aria-label="Homepage layout preview" data-layout={layout || 'stack'}>
    <h3>Layout preview</h3>
    <p>Drag a tile to its new position. With a keyboard, press Space to pick up, use the arrow keys to move, then press Space to drop.</p>
    <DraggableSortable className={styles.grid} ids={value.map(String)} onDragEnd={({ moveFromIndex, moveToIndex }) => {
      if (readOnly || processing || moveFromIndex < 0 || moveToIndex < 0 || moveFromIndex === moveToIndex) return
      const next = [...value]
      next.splice(moveToIndex, 0, ...next.splice(moveFromIndex, 1))
      dispatchFields({ type: 'UPDATE', path: 'homeMedia', value: next })
      setModified(true)
    }}>
      {value.map((id, index) => <DraggableSortableItem key={id} id={String(id)} disabled={readOnly || processing}>
        {({ attributes, listeners, setNodeRef, isDragging, transform, transition }) =>
          <button type="button" ref={setNodeRef} {...attributes} {...listeners}
            disabled={readOnly || processing} className={styles.tile} data-dragging={isDragging}
            aria-label={'Move media at position ' + (index + 1)}
            style={{ transform, transition }}>
            <MediaTile id={id} />
          </button>}
      </DraggableSortableItem>)}
    </DraggableSortable>
  </section>
}
