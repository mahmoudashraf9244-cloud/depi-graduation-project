import { NavLink } from 'react-router-dom'
import { useCart } from '../contexts/CartContext'
import { useAuth } from '../contexts/AuthContext'
import { usePreferences } from '../contexts/PreferencesContext'
import './Navbar.css'

export default function Navbar() {
  const { itemCount } = useCart()
  const { user, logout } = useAuth()
  const { language, theme, toggleLanguage, toggleTheme } = usePreferences()
  const ar = language === 'ar'
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <NavLink className="brand" to="/">
          <img className="brand__logo" src="/nova-space-logo.svg" alt="" aria-hidden="true" />
          <span>Nova Space</span>
        </NavLink>
        <div className="nav-groups">
          <nav className="nav-group" aria-label="Store navigation">
            <NavLink to="/">{ar ? 'الرئيسية' : 'Home'}</NavLink>
            <NavLink to="/products">{ar ? 'المنتجات' : 'Products'}</NavLink>
          </nav>
          {user?.role === 'admin' && (
            <nav className="nav-group nav-group--admin" aria-label="Administration navigation">
              <NavLink end to="/admin">
                {ar ? 'لوحة التحكم' : 'Dashboard'}
              </NavLink>
              <NavLink to="/admin/products">{ar ? 'إدارة المنتجات' : 'Admin Products'}</NavLink>
              <NavLink to="/admin/orders">{ar ? 'إدارة الطلبات' : 'Admin Orders'}</NavLink>
            </nav>
          )}
        </div>
        <div className="nav-actions">
          <NavLink
            className="cart-link nav-link position-relative"
            to="/cart"
            aria-label={ar ? `السلة، ${itemCount} منتجات` : `Cart, ${itemCount} items`}
          >
            <svg className="cart-icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 4h2l2.2 10.1a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 1.9-1.4L20 8H6" />
              <circle cx="10" cy="19" r="1.2" />
              <circle cx="17" cy="19" r="1.2" />
            </svg>
            <span>{ar ? 'السلة' : 'Cart'}</span>
            {itemCount > 0 && (
              <span className="cart-badge badge rounded-pill" aria-hidden="true">
                {itemCount}
              </span>
            )}
          </NavLink>
          <span className="nav-divider" aria-hidden="true" />
          <button className="nav-button" type="button" onClick={toggleLanguage}>
            {ar ? 'EN' : 'عربي'}
          </button>
          <button className="nav-button" type="button" onClick={toggleTheme}>
            {theme === 'light' ? (ar ? 'داكن' : 'Dark') : ar ? 'فاتح' : 'Light'}
          </button>
          {user ? (
            <button className="nav-button nav-button--account" type="button" onClick={logout}>
              {ar ? 'خروج' : 'Log out'}
            </button>
          ) : (
            <NavLink className="nav-login" to="/login">
              {ar ? 'دخول' : 'Log in'}
            </NavLink>
          )}
        </div>
      </div>
    </header>
  )
}
