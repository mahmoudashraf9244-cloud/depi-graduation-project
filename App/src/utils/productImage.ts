import imageManifest from '../data/product-images.json' with { type: 'json' }

type CachedImage = { card: string; detail: string; cardWidth: number; detailWidth: number }
const images = imageManifest as Record<string, CachedImage>

export function resolveProductImage(url: string, variant: 'card' | 'detail' = 'card') {
  const image = images[url]
  if (image)
    return {
      src: image[variant],
      srcSet: `${image.card} ${image.cardWidth}w, ${image.detail} ${image.detailWidth}w`,
    }
  const safe = /^https?:\/\//i.test(url) || /^\/(?!\/)/.test(url)
  return { src: safe ? url : '/product-placeholder.svg', srcSet: undefined }
}

export function getProductFallbackImage(_category?: string) {
  void _category
  return '/product-placeholder.svg'
}
