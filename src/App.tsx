import { useEffect, useRef } from 'react'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router'
import { AlbumPage, ArtistPage } from './Discography.tsx'
import { useI18n } from './i18n.tsx'
import { LANGS } from './lang.ts'
import { GiftPage, MixtapeEditor } from './Mixtape.tsx'
import { Home, NotFound } from './pages.tsx'
import { Equalizer } from './PixelArt.tsx'
import { PlayerProvider } from './player.tsx'
import { PlaylistPage, Playlists, Shared } from './Playlists.tsx'
import { Search } from './Search.tsx'
import { TrackPage } from './TrackPage.tsx'
import { PlaylistsProvider } from './store.tsx'
import { WorldMap } from './WorldMap.tsx'

export function App() {
  const { t, lang, setLang } = useI18n()
  const { pathname } = useLocation()
  const main = useRef<HTMLElement>(null)
  const shown = useRef(pathname)

  // Al cambiar de página: arriba del todo y con el foco en el contenido, como una carga normal.
  useEffect(() => {
    if (shown.current === pathname) return
    shown.current = pathname
    window.scrollTo(0, 0)
    main.current!.focus({ preventScroll: true })
  }, [pathname])

  return (
    <PlaylistsProvider>
      <PlayerProvider>
        <a className="skip" href="#main">
          {t('skip')}
        </a>
        <header>
          <Link className="brand" to="/">
            <Equalizer /> HarmoniQ
          </Link>
          <nav>
            <NavLink to="/" end>
              {t('home')}
            </NavLink>
            <NavLink to="/search">{t('search')}</NavLink>
            <NavLink to="/map">{t('map')}</NavLink>
            <NavLink to="/playlists">{t('playlists')}</NavLink>
            <NavLink to="/mixtape">{t('mixtape')}</NavLink>
          </nav>
          <div className="langs" role="group" aria-label={t('language')}>
            {LANGS.map((code) => (
              <button key={code} type="button" aria-pressed={code === lang} onClick={() => setLang(code)}>
                {code.toUpperCase()}
              </button>
            ))}
          </div>
        </header>
        <main id="main" ref={main} tabIndex={-1}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/search" element={<Search />} />
            <Route path="/map" element={<WorldMap />} />
            <Route path="/playlists" element={<Playlists />} />
            <Route path="/playlists/:id" element={<PlaylistPage />} />
            <Route path="/share" element={<Shared />} />
            <Route path="/artist/:id" element={<ArtistPage />} />
            <Route path="/album/:id" element={<AlbumPage />} />
            <Route path="/mixtape" element={<MixtapeEditor />} />
            <Route path="/tape" element={<GiftPage />} />
            <Route path="/track/:id" element={<TrackPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </PlayerProvider>
    </PlaylistsProvider>
  )
}
