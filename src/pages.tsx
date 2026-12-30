import { useEffect } from 'react'
import { Link, useSearchParams } from 'react-router'
import { countryName, hasChart, pickCountry } from './countries.ts'
import { useI18n } from './i18n.tsx'
import { topTracks } from './itunes.ts'
import { Jukebox } from './Jukebox.tsx'
import { readLocal, writeLocal } from './local.ts'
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
  const [params] = useSearchParams()
  const asked = params.get('c')
  const country = hasChart(asked) ? asked : pickCountry(readLocal('country'), lang, navigator.languages)
  // Lo elegido en el mapa se recuerda para la próxima visita.
  useEffect(() => {
    if (hasChart(asked)) writeLocal('country', asked)
  }, [asked])
  const chart = useRequest(country, (signal) => topTracks(country, signal))
  return (
    <>
      <Jukebox tracks={chart?.value ?? []}>
        <h1>HarmoniQ</h1>
        <p>{t('tagline')}</p>
        <h2>
          {t('chart')} · {countryName(country, lang)}
        </h2>
        <p>
          <Link to="/map">{t('changeCountry')}</Link>
        </p>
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
