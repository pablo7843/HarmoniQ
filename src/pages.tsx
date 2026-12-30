import { useEffect } from 'react'
import { Link } from 'react-router'
import { useI18n } from './i18n.tsx'
import type { Key } from './lang.ts'
import { Cassette } from './PixelArt.tsx'

export function useTitle(title: string) {
  useEffect(() => {
    document.title = `${title} · HarmoniQ`
  }, [title])
}

export function Home() {
  const { t } = useI18n()
  useTitle(t('home'))
  const features = ['listen', 'save', 'lyrics'] as const
  return (
    <>
      <section className="hero">
        <Cassette />
        <h1>HarmoniQ</h1>
        <p>{t('tagline')}</p>
        <Link className="button" to="/search">
          {t('cta')}
        </Link>
      </section>
      <ul className="features">
        {features.map((name) => (
          <li className="panel" key={name}>
            <h2>{t(`${name}Title`)}</h2>
            <p>{t(`${name}Text`)}</p>
          </li>
        ))}
      </ul>
    </>
  )
}

/** Página pendiente: las fases 3 y 4 la sustituyen. */
export function Soon({ title }: { title: Key }) {
  const { t } = useI18n()
  useTitle(t(title))
  return (
    <section className="panel">
      <h1>{t(title)}</h1>
      <p>{t('soon')}</p>
    </section>
  )
}

export function NotFound() {
  const { t } = useI18n()
  useTitle('404')
  return (
    <section className="hero">
      <h1>404</h1>
      <p>{t('notFound')}</p>
      <Link className="button" to="/">
        {t('back')}
      </Link>
    </section>
  )
}
