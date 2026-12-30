import { useEffect } from 'react'
import { Link } from 'react-router'
import { useI18n } from './i18n.tsx'
import { topTracks } from './itunes.ts'
import { Jukebox } from './Jukebox.tsx'
import { Cassette } from './PixelArt.tsx'
import { useRequest } from './useRequest.ts'

export function useTitle(title: string) {
  useEffect(() => {
    document.title = `${title} · HarmoniQ`
  }, [title])
}

export function Home() {
  const { t, lang } = useI18n()
  useTitle(t('home'))
  const country = lang === 'en' ? 'US' : 'ES'
  const chart = useRequest(country, (signal) => topTracks(country, signal))
  const place = new Intl.DisplayNames(lang === 'val' ? 'ca' : lang, { type: 'region' }).of(country)
  return (
    <>
      <Jukebox tracks={chart?.value ?? []}>
        <h1>HarmoniQ</h1>
        <p>{t('tagline')}</p>
        <h2>
          {t('chart')} · {place}
        </h2>
        <p role="status">
          {!chart && t('loadingChart')}
          {(chart?.error || chart?.value?.length === 0) && t('chartError')}
        </p>
      </Jukebox>
      <p className="credit">
        {t('courtesy')} <Link to="/search">{t('cta')}</Link>
      </p>
    </>
  )
}

export function NotFound() {
  const { t } = useI18n()
  useTitle('404')
  return (
    <section className="hero">
      <Cassette />
      <h1>404</h1>
      <p>{t('notFound')}</p>
      <Link className="button" to="/">
        {t('back')}
      </Link>
    </section>
  )
}
