import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { messages, pickLang, type Key, type Lang } from './lang.ts'
import { readLocal, writeLocal } from './local.ts'

const I18n = createContext<{ lang: Lang; setLang: (lang: Lang) => void; t: (key: Key) => string } | null>(null)

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setState] = useState(() => pickLang(readLocal('lang'), navigator.languages))

  useEffect(() => {
    document.documentElement.lang = lang === 'val' ? 'ca-valencia' : lang
  }, [lang])

  const setLang = (next: Lang) => {
    setState(next)
    writeLocal('lang', next)
  }

  return <I18n value={{ lang, setLang, t: (key) => messages[lang][key] }}>{children}</I18n>
}

export function useI18n() {
  const value = useContext(I18n)
  if (!value) throw new Error('useI18n fuera de I18nProvider')
  return value
}
