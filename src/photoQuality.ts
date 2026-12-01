import type { Product, SiteSetting } from './payload-types'

export const photoQualityOptions = [
  { label: 'Standard (75)', value: 'standard' },
  { label: 'High (90)', value: 'high' },
  { label: 'Original file (no compression)', value: 'original' },
]

export type PhotoQuality = NonNullable<SiteSetting['photoQuality']>

export function resolvePhotoQuality(site: SiteSetting['photoQuality'], product?: Product['photoQuality']): PhotoQuality {
  return product && product !== 'inherit' ? product : site ?? 'high'
}

export function photoProps(mode: PhotoQuality, thumbnail = false) {
  if (mode === 'original') return { unoptimized: true }
  return { quality: mode === 'standard' || thumbnail ? 75 : 90 }
}
