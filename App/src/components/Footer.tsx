import { Link } from 'react-router-dom'
import './Footer.css'
import { usePreferences } from '../contexts/PreferencesContext'
import { useAuth } from '../contexts/AuthContext'

const highlights = ['Live inventory', 'Clear, honest pricing', 'Secure checkout']

export default function Footer() {
  const { language } = usePreferences()
  const { user } = useAuth()
  const ar = language === 'ar'
  // no real social accounts exist yet, so this footer doesn't pretend to link to any;
  // the old "Secure stock updates" dead-looking link was turned into an honest highlight list instead
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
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
            {(ar ? ['المخزون الحالي', 'أسعار واضحة', 'تأكيد الطلب بسهولة'] : highlights).map(
              (item) => (
                <li key={item}>{item}</li>
              ),
            )}
          </ul>
        </div>
        <div className="site-footer__column">
          <h3>{ar ? 'تسوق' : 'Shop'}</h3>
          <Link to="/products">{ar ? 'كل المنتجات' : 'All products'}</Link>
          <Link to="/cart">{ar ? 'سلة التسوق' : 'Your cart'}</Link>
          <Link to={user?.role === 'admin' ? '/admin' : '/login'}>
            {user?.role === 'admin'
              ? ar
                ? 'لوحة التحكم'
                : 'Dashboard'
              : ar
                ? 'الحساب'
                : 'Account'}
          </Link>
        </div>
        <div className="site-footer__column">
          <h3>{ar ? 'اكتشف' : 'Explore'}</h3>
          <Link to="/products">{ar ? 'تصفح الكتالوج' : 'Browse catalog'}</Link>
          <Link to="/checkout">{ar ? 'إتمام الطلب' : 'Checkout'}</Link>
        </div>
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
