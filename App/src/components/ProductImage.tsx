import { memo, useState, type ImgHTMLAttributes } from 'react'
import { resolveProductImage } from '../utils/productImage'

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet' | 'loading' | 'onError'> & {
  src: string
  variant?: 'card' | 'detail'
  priority?: boolean
}

function ImageElement({
  src,
  variant = 'card',
  priority = false,
  sizes = '400px',
  ...props
}: Props) {
  const [failed, setFailed] = useState(false)
  const image = failed
    ? { src: '/product-placeholder.svg', srcSet: undefined }
    : resolveProductImage(src, variant)
  return (
    <img
      {...props}
      src={image.src}
      srcSet={image.srcSet}
      sizes={image.srcSet ? sizes : undefined}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
      width={400}
      height={400}
      onError={() => {
        if (!failed) setFailed(true)
      }}
    />
  )
}

function ProductImage(props: Props) {
  return <ImageElement key={props.src} {...props} />
}

export default memo(ProductImage)
