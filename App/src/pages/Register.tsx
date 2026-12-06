import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register } from "../services/authService";
import { useAuth } from "../contexts/AuthContext";
import Button from "../components/Button";
import { usePreferences } from "../contexts/PreferencesContext";

export default function Register() {
  const navigate = useNavigate();
  const { setSession } = useAuth();
  const { language } = usePreferences();
  const ar = language === 'ar';
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      const data = await register({
        name: String(form.get("name")),
        email: String(form.get("email")),
        password: String(form.get("password")),
      });
      setSession(data.token, data.user);
      navigate("/products");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to register");
    }
  }
  return (
    <main className="auth-page">
      <p className="eyebrow">Nova Space account</p>
      <h1>{ar ? 'إنشاء حساب' : 'Create account'}</h1>
      <form className="checkout-form" onSubmit={submit}>
        <label>
          {ar ? 'الاسم' : 'Name'}
          <input name="name" minLength={2} required />
        </label>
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
        <Button type="submit">
          {ar ? 'إنشاء الحساب' : 'Create account'}
        </Button>
      </form>
      <p>
        {ar ? 'لديك حساب بالفعل؟' : 'Already registered?'} <Link to="/login">{ar ? 'تسجيل الدخول' : 'Log in'}</Link>
      </p>
    </main>
  );
}
