import { Link, useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import type { Product } from '../types/product'
import { fetchProduct } from '../services/productApi'
import { useCart } from '../contexts/CartContext'
import { getProductFallbackImage } from '../utils/productImage'
import Button from '../components/Button'
import { usePreferences } from '../contexts/PreferencesContext'

function ProductDetails() {
  const { productId } = useParams()
  const [product, setProduct] = useState<Product | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(false)
  const { addItem } = useCart()
  const { language } = usePreferences()
  const ar = language === 'ar'
  const attributes = product?.description.split(/\n|\t/).map((part) => part.trim()).filter(Boolean).map((part) => {
    const separator = part.indexOf(' ')
    return separator > 0 ? { label: part.slice(0, separator), value: part.slice(separator + 1) } : { label: 'Details', value: part }
  }) ?? []

  useEffect(() => {
    if (!productId) return
    fetchProduct(productId)
      .then(setProduct)
      .catch(() => setError(true))
      .finally(() => setIsLoading(false))
  }, [productId])

  if (isLoading) return <main><p role="status">Loading product…</p></main>

  if (error || !product) {
    return <main><h1>{ar ? 'المنتج غير موجود' : 'Product not found'}</h1><Link to="/products">{ar ? 'العودة للمنتجات' : 'Back to products'}</Link></main>
  }

  return (
    <main className="product-details">
      <img src={product.imageUrl} alt={product.name} loading="eager" decoding="async" onError={(event) => { event.currentTarget.onerror = () => { event.currentTarget.src = '/product-placeholder.svg' }; event.currentTarget.src = getProductFallbackImage(product.category) }} />
      <div>
        <p className="eyebrow">{product.category}</p>
        <h1>{product.name}</h1>
        <p className="product-details__description">{product.description}</p>
        {attributes.length > 0 && <dl className="product-attributes">{attributes.map((attribute, index) => <div key={`${attribute.label}-${index}`}><dt>{attribute.label}</dt><dd>{attribute.value}</dd></div>)}</dl>}
        <p className="product-details__price">{product.discountPrice ?? product.price} EGP</p>
        <p>{product.stock > 0 ? `${product.stock} ${ar ? 'متاح' : 'available'}` : (ar ? 'غير متاح' : 'Out of stock')}</p>
        <Button type="button" onClick={() => addItem(product)}>{ar ? 'أضف إلى السلة' : 'Add to cart'}</Button>
      </div>
    </main>
  )
}

export default ProductDetails
