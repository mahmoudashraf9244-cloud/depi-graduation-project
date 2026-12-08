import { Link } from 'react-router-dom'
import './Footer.css'
import { usePreferences } from '../contexts/PreferencesContext'
import { useAuth } from '../contexts/AuthContext'

const customerHighlights = ['Real product photos', 'Clear prices', 'Simple checkout']
const adminHighlights = ['Catalog management', 'Stock control', 'Order oversight']

export default function Footer() {
  const { language } = usePreferences()
  const { user, logout } = useAuth()
  const ar = language === 'ar'
  // the old "Secure stock updates" dead-looking link was turned into an honest highlight list instead
  return (
    <footer className="site-footer">
      <div
        className={`site-footer__inner${user?.role === 'admin' ? ' site-footer__inner--admin' : ''}`}
      >
        <div className="site-footer__brand-block">
          <Link className="site-footer__brand" to="/">
            <img src="/nova-space-logo.svg" alt="" aria-hidden="true" />
            <span>Nova Space</span>
          </Link>
          <p>
            {ar
              ? 'منتجات مختارة وأسعار واضحة وتجربة تسوق أسهل.'
              : 'Thoughtful products, clear prices, and a smoother way to shop.'}
          </p>
          <ul className="site-footer__highlights">
            {(ar
              ? user?.role === 'admin'
                ? ['إدارة المنتجات', 'متابعة المخزون', 'إدارة الطلبات']
                : ['صور المنتجات', 'أسعار واضحة', 'طلب سهل']
              : user?.role === 'admin'
                ? adminHighlights
                : customerHighlights
            ).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        {user?.role === 'admin' ? (
          <div className="site-footer__column">
            <h2>{ar ? 'إدارة المتجر' : 'Store management'}</h2>
            <Link to="/admin">{ar ? 'لوحة التحكم' : 'Dashboard'}</Link>
            <Link to="/admin/products">{ar ? 'المنتجات' : 'Admin Products'}</Link>
            <Link to="/admin/orders">{ar ? 'الطلبات' : 'Admin Orders'}</Link>
          </div>
        ) : (
          <>
            <div className="site-footer__column">
              <h2>{ar ? 'تسوق' : 'Shop'}</h2>
              <Link to="/products">{ar ? 'كل المنتجات' : 'All products'}</Link>
              <Link to="/products?discounted=true">{ar ? 'العروض' : 'Current offers'}</Link>
              <Link to="/cart">{ar ? 'سلة التسوق' : 'Your cart'}</Link>
            </div>
            <div className="site-footer__column">
              <h2>{ar ? 'حسابك' : 'Your account'}</h2>
              {user ? (
                <button className="site-footer__action" type="button" onClick={logout}>
                  {ar ? 'تسجيل الخروج' : 'Log out'}
                </button>
              ) : (
                <>
                  <Link to="/login">{ar ? 'تسجيل الدخول' : 'Log in'}</Link>
                  <Link to="/register">{ar ? 'إنشاء حساب' : 'Create account'}</Link>
                </>
              )}
              <Link to="/checkout">{ar ? 'إتمام الطلب' : 'Checkout'}</Link>
            </div>
          </>
        )}
      </div>
      <div className="site-footer__bottom">
        <small>
          © 2026 Nova Space.{' '}
          {ar ? 'تجربة تسوق واضحة وبسيطة.' : 'Built for a clear shopping experience.'}
        </small>
      </div>
    </footer>
  )
}
