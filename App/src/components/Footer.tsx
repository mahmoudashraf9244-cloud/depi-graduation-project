import { Link } from 'react-router-dom'
import './Footer.css'

export default function Footer() {
  return <footer className="site-footer"><div className="site-footer__inner"><div className="site-footer__brand-block"><Link className="site-footer__brand" to="/"><img src="/nova-space-logo.svg" alt="" aria-hidden="true" /> <span>Nova Space</span></Link><p>Thoughtful products, clear prices, and a smoother way to shop.</p><div className="site-footer__socials" aria-label="Social links"><span>in</span><span>ig</span><span>f</span></div></div><div className="site-footer__column"><h3>Shop</h3><Link to="/products">All products</Link><Link to="/cart">Your cart</Link><Link to="/login">Account</Link></div><div className="site-footer__column"><h3>Support</h3><Link to="/products">Browse catalog</Link><Link to="/checkout">Checkout</Link><span>Secure stock updates</span></div></div><div className="site-footer__bottom"><small>© 2026 Nova Space. Built for a clear shopping experience.</small><span>Lightweight checkout · Live inventory</span></div></footer>
}
