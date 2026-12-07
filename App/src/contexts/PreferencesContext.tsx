import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
type Language = 'en' | 'ar'
type Theme = 'light' | 'dark'
type Preferences = {
  language: Language
  theme: Theme
  toggleLanguage: () => void
  toggleTheme: () => void
}
const PreferencesContext = createContext<Preferences | null>(null)
export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() =>
    localStorage.getItem('nova_space_language') === 'ar' ? 'ar' : 'en',
  )
  const [theme, setTheme] = useState<Theme>(
    () =>
      localStorage.getItem('nova_space_theme') === 'light'
        ? 'light'
        : 'dark' /* dark is the brand's default now, light stays opt-in */,
  )
  useEffect(() => {
    document.documentElement.lang = language
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr'
    localStorage.setItem('nova_space_language', language)
  }, [language])
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('nova_space_theme', theme)
  }, [theme])
  const value = useMemo(
    () => ({
      language,
      theme,
      toggleLanguage: () => setLanguage((current) => (current === 'en' ? 'ar' : 'en')),
      toggleTheme: () => setTheme((current) => (current === 'light' ? 'dark' : 'light')),
    }),
    [language, theme],
  )
  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>
}
export function usePreferences() {
  const context = useContext(PreferencesContext)
  if (!context) throw new Error('usePreferences must be used inside PreferencesProvider')
  return context
}
