'use client'

const toURL = (src: unknown): URL | null => {
  if (typeof src !== 'string' || !src) return null
  try {
    return new URL(src, 'http://localhost')
  } catch {
    return null
  }
}

export default function figmaNextImageLoader({
  src,
  width,
  quality,
}: {
  src: string
  width: number
  quality?: number
}) {
  const url = toURL(src)
  if (url && url.pathname.includes('/api/') && url.pathname.includes('/file/')) {
    url.searchParams.set('width', String(width))
    if (quality) url.searchParams.set('quality', String(quality))
    return url.pathname + url.search
  }
  if (url && (url.protocol === 'http:' || url.protocol === 'https:')) return src
  return src
}
