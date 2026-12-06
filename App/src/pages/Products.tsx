import { Link } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'
import ProductCard from '../components/ProductCard'
import type { Product } from '../types/product'
import { fetchProduct, fetchProducts } from '../services/productApi'
import { usePreferences } from '../contexts/PreferencesContext'

function Products() {
  const { language } = usePreferences()
  const ar = language === 'ar'
  const [products, setProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [inStockOnly, setInStockOnly] = useState(false)

  useEffect(() => {
    fetchProducts()
      .then(setProducts)
      .catch(() => setError('Products are temporarily unavailable.'))
      .finally(() => setIsLoading(false))
  }, [])

  const categories = useMemo(() => ['All', ...new Set(products.map((product) => product.category))], [products])
  const visibleProducts = useMemo(() => products.filter((product) => {
    const matchesQuery = `${product.name} ${product.description}`.toLowerCase().includes(query.toLowerCase())
    const matchesCategory = category === 'All' || product.category === category
    return matchesQuery && matchesCategory && (!inStockOnly || product.stock > 0)
  }), [products, query, category, inStockOnly])

  return (
    <main>
      <header>
        <p>Nova Space catalog</p>
        <h1>{ar ? 'المنتجات' : 'Products'}</h1>
        <p>{ar ? 'تصفح المنتجات المتاحة والمخزون الحالي.' : 'Browse the available products and their current stock.'}</p>
      </header>

      {!isLoading && !error && products.length > 0 && <div className="catalog-toolbar" aria-label="Product filters">
        <label>{ar ? 'البحث عن المنتجات' : 'Search products'}<input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={ar ? 'ابحث بالاسم' : 'Search by name'} /></label>
        <label>Category<select value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label className="checkbox-label"><input type="checkbox" checked={inStockOnly} onChange={(event) => setInStockOnly(event.target.checked)} /> {ar ? 'المتاح فقط' : 'In stock only'}</label>
      </div>}

      {isLoading && <p role="status">Loading products…</p>}
      {error && <p role="alert">{error}</p>}
      {!isLoading && !error && visibleProducts.length === 0 && <p role="status">No products match these filters.</p>}
      {!isLoading && !error && visibleProducts.length > 0 && <section className="product-grid" aria-label="Product list">
        {visibleProducts.map((product) => (
          <Link className="product-link" key={product.id} to={`/products/${product.id}`} onMouseEnter={() => { void fetchProduct(product.id) }} onFocus={() => { void fetchProduct(product.id) }}>
            <ProductCard product={product} />
          </Link>
        ))}
      </section>}
    </main>
  )
}

export default Products
