import { Link } from 'react-router-dom'
import { usePreferences } from '../contexts/PreferencesContext'

export default function NotFound() {
  const { language } = usePreferences()
  const ar = language === 'ar'

  return (
    <main>
      <p className="eyebrow">404</p>
      <h1>{ar ? 'الصفحة غير موجودة' : 'Page not found'}</h1>
      <p>{ar ? 'الرابط ده مش موجود أو اتنقل.' : 'This page does not exist or may have moved.'}</p>
      <Link className="button button--primary" to="/products">
        {ar ? 'العودة للمنتجات' : 'Back to products'}
      </Link>
    </main>
  )
}
