import type { Product } from '../types/product'
import './ProductCard.css'
import { getProductFallbackImage } from '../utils/productImage'

type ProductCardProps = {
  product: Product
}

function ProductCard({ product }: ProductCardProps) {
  const displayPrice = product.discountPrice ?? product.price
  const isInStock = product.isActive && product.stock > 0

  return (
    <article className="product-card">
      <img className="product-card__image" src={product.imageUrl} alt={product.name} onError={(event) => { event.currentTarget.onerror = () => { event.currentTarget.src = '/product-placeholder.svg' }; event.currentTarget.src = getProductFallbackImage(product.category) }} />

      <div className="product-card__content">
        <p className="product-card__category">{product.category}</p>
        <h2 className="product-card__name">{product.name}</h2>
        <p className="product-card__price">{displayPrice} EGP</p>
        <p className="product-card__stock">
          {isInStock ? `${product.stock} available` : 'Out of stock'}
        </p>
      </div>
    </article>
  )
}

export default ProductCard
