import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { login } from '../services/authService'
import { useAuth } from '../contexts/AuthContext'
import Button from '../components/Button'
import { usePreferences } from '../contexts/PreferencesContext'

export default function Login() {
  const navigate = useNavigate()
  const { setSession } = useAuth()
  const { language } = usePreferences()
  const ar = language === 'ar'
  const [error, setError] = useState('')
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    try {
      const data = await login({
        email: String(form.get('email')),
        password: String(form.get('password')),
      })
      setSession(data.token, data.user)
      navigate(data.user.role === 'admin' ? '/' : '/products')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to login')
    }
  }
  return (
    <main className="auth-page">
      <p className="eyebrow">Nova Space account</p>
      <h1>{ar ? 'تسجيل الدخول' : 'Log in'}</h1>
      <form className="checkout-form" onSubmit={submit}>
        <label>
          {ar ? 'البريد الإلكتروني' : 'Email'}
          <input name="email" type="email" required />
        </label>
        <label>
          {ar ? 'كلمة المرور' : 'Password'}
          <input name="password" type="password" minLength={8} required />
        </label>
        {error && (
          <p role="alert" className="form-error">
            {error}
          </p>
        )}
        <Button type="submit">{ar ? 'دخول' : 'Log in'}</Button>
      </form>
      <p>
        {ar ? 'جديد هنا؟' : 'New here?'}{' '}
        <Link to="/register">{ar ? 'إنشاء حساب' : 'Create an account'}</Link>
      </p>
    </main>
  )
}
