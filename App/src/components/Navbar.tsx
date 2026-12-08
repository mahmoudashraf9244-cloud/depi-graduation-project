import { useState, type FormEvent } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useCart } from '../contexts/CartContext'
import { useAuth } from '../contexts/AuthContext'
import { usePreferences } from '../contexts/PreferencesContext'
import './Navbar.css'

export default function Navbar() {
  const { itemCount } = useCart()
  const { user, logout } = useAuth()
  const { language, theme, toggleLanguage, toggleTheme } = usePreferences()
  const ar = language === 'ar'
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const isAdmin = user?.role === 'admin'
  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const query = search.trim()
    navigate(query ? `/products?q=${encodeURIComponent(query)}` : '/products')
  }
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <NavLink className="brand" to="/">
          <img className="brand__logo" src="/nova-space-logo.svg" alt="" aria-hidden="true" />
          <span className="brand__wordmark">
            Nova <span>Space</span>
          </span>
        </NavLink>
        <div className="nav-groups">
          <nav className="nav-group" aria-label="Store navigation">
            <NavLink
              to="/"
              onClick={() => window.scrollTo({ top: 0, left: 0, behavior: 'instant' })}
            >
              {ar ? 'الرئيسية' : 'Home'}
            </NavLink>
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
        {!isAdmin && (
          <form
            className="nav-search"
            role="search"
            aria-label={ar ? 'بحث في المنتجات' : 'Search the catalog'}
            onSubmit={submitSearch}
          >
            <input
              type="text"
              aria-label={ar ? 'ابحث عن المنتجات' : 'Search products'}
              placeholder={ar ? 'ابحث باسم المنتج' : 'Search by product name'}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            {search && (
              <button
                className="nav-search__clear"
                type="button"
                aria-label={ar ? 'مسح البحث' : 'Clear search'}
                onClick={() => setSearch('')}
              >
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="m7 7 10 10M17 7 7 17" />
                </svg>
              </button>
            )}
            <button className="nav-search__submit" type="submit" aria-label={ar ? 'بحث' : 'Search'}>
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="10.5" cy="10.5" r="6.5" />
                <path d="m16 16 4 4" />
              </svg>
            </button>
          </form>
        )}
        <div className="nav-actions">
          {!isAdmin && (
            <NavLink
              className={({ isActive }) =>
                `cart-link nav-link position-relative${isActive ? ' active' : ''}${itemCount ? ' cart-link--has-items' : ''}`
              }
              to="/cart"
              aria-label={ar ? `السلة ${itemCount} منتجات` : `Cart ${itemCount} items`}
            >
              <svg className="cart-icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 4h2l2.2 10.1a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 1.9-1.4L20 8H6" />
                <circle cx="10" cy="19" r="1.2" />
                <circle cx="17" cy="19" r="1.2" />
              </svg>
              <span>{ar ? 'السلة' : 'Cart'}</span>
              {itemCount > 0 && (
                <span className="cart-badge badge rounded-pill" key={itemCount} aria-hidden="true">
                  {' '}
                  {itemCount}
                </span>
              )}
            </NavLink>
          )}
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
