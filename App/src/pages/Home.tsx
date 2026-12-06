import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { usePreferences } from '../contexts/PreferencesContext'
import { fetchProducts } from '../services/productApi'
import type { Product } from '../types/product'
import ProductCard from '../components/ProductCard'
import './Home.css'

export default function Home() {
  const { language } = usePreferences()
  const ar = language === 'ar'
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    fetchProducts().then(setProducts).catch(() => { setProducts([]); setError(true) }).finally(() => setLoading(false))
  }, [])

  const deals = useMemo(() => products.filter((product) => product.discountPrice !== null && product.discountPrice < product.price).slice(0, 4), [products])
  const maxDiscount = useMemo(() => products.reduce((max, product) => product.discountPrice && product.price > 0 ? Math.max(max, Math.round((1 - product.discountPrice / product.price) * 100)) : max, 0), [products])
  const picks = (deals.length ? deals : products.filter((product) => product.isActive && product.stock > 0)).slice(0, 4)

  return (
    <main className="home-page">
      <section className="home-hero">
        <div className="home-hero__content">
          <p className="eyebrow">Nova Space</p>
          <h1>{ar ? 'اختياراتك اليومية، في مكان واحد.' : 'Discover more. Shop better.'}</h1>
          <p>{maxDiscount > 0 ? (ar ? `عروض حقيقية بخصم يصل إلى ${maxDiscount}% على منتجات مختارة.` : `Curated products, clear prices, and real offers up to ${maxDiscount}% off.`) : (ar ? 'اكتشف منتجات مختارة، أسعار واضحة، وتجربة شراء بسيطة من أول تصفح حتى تأكيد الطلب.' : 'Discover curated products, clear prices, and a simple journey from browsing to order confirmation.')}</p>
          <div className="home-hero__actions">
            <Link className="button button--primary" to="/products">{ar ? 'تسوق الآن' : 'Shop now'}</Link>
            
          </div>
        </div>
        <div className="home-hero__visual" aria-hidden="true"><img src="/banners/nova-space-hero.png" alt="" /></div>
      </section>

      <section className="promo-grid" aria-label={ar ? 'عروض المتجر' : 'Store promotions'}>
        <article className="promo-card promo-card--accent"><span className="promo-card__label">{ar ? 'اختيارات الأسبوع' : 'Weekly picks'}</span><h2>{ar ? 'منتجات تستحق التجربة' : 'Products worth discovering'}</h2><Link to="/products">{ar ? 'شاهد الكل' : 'View all'} →</Link></article>
        <article className="promo-card"><span className="promo-card__label">{ar ? 'تسوق بذكاء' : 'Shop smart'}</span><h2>{ar ? 'مخزون واضح، وقرار أسهل' : 'Clear stock. Easier decisions.'}</h2><p>{ar ? 'اعرف المتاح قبل ما تضيف للسلة.' : 'See availability before you add to cart.'}</p></article>
        <article className="promo-card promo-card--deals"><span className="promo-card__label">{ar ? 'عروض حقيقية' : 'Real offers'}</span><h2>{maxDiscount > 0 ? (ar ? `خصم يصل إلى ${maxDiscount}%` : `Up to ${maxDiscount}% off`) : (ar ? 'عروض محدثة باستمرار' : 'Offers updated regularly')}</h2><p>{ar ? 'الأسعار المعروضة متصلة بالكتالوج الفعلي.' : 'Prices are connected to the live catalog.'}</p></article>
      </section>

      <section className="home-section">
        <div className="section-heading"><div><p className="eyebrow">{deals.length ? (ar ? 'عروض اليوم' : 'Today’s offers') : (ar ? 'مختاراتنا' : 'Featured picks')}</p><h2>{deals.length ? (ar ? 'خصومات تستحق المشاهدة' : 'Deals worth a look') : (ar ? 'ابدأ من هنا' : 'Start here')}</h2></div><Link to="/products">{ar ? 'كل المنتجات' : 'All products'} →</Link></div>
        {loading && <div className="loading-skeleton home-loading" aria-label={ar ? 'جاري التحميل' : 'Loading products'}><span /><span /><span /><span /></div>}
        {!loading && error && <p className="state-message" role="alert">{ar ? 'تعذر تحميل المنتجات.' : 'We could not load products right now.'}</p>}
        {!loading && !error && picks.length === 0 && <p className="state-message">{ar ? 'لا توجد منتجات متاحة حاليًا.' : 'No products are available right now.'}</p>}
        {!loading && !error && picks.length > 0 && <div className="product-grid home-product-grid">{picks.map((product) => <Link className="product-link" to={`/products/${product.id}`} key={product.id}><ProductCard product={product} /></Link>)}</div>}
      </section>
    </main>
  )
}
