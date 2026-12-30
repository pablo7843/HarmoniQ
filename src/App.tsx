import { Link, NavLink, Route, Routes } from 'react-router'
import { useI18n } from './i18n.tsx'
import { LANGS } from './lang.ts'
import { Home, NotFound } from './pages.tsx'
import { Equalizer } from './PixelArt.tsx'
import { PlayerProvider } from './player.tsx'
import { PlaylistPage, Playlists, Shared } from './Playlists.tsx'
import { Search } from './Search.tsx'
import { TrackPage } from './TrackPage.tsx'
import { PlaylistsProvider } from './store.tsx'

export function App() {
  const { t, lang, setLang } = useI18n()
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
            <NavLink to="/playlists">{t('playlists')}</NavLink>
          </nav>
          <div className="langs" role="group" aria-label={t('language')}>
            {LANGS.map((code) => (
              <button key={code} type="button" aria-pressed={code === lang} onClick={() => setLang(code)}>
                {code.toUpperCase()}
              </button>
            ))}
          </div>
        </header>
        <main id="main">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/search" element={<Search />} />
            <Route path="/playlists" element={<Playlists />} />
            <Route path="/playlists/:id" element={<PlaylistPage />} />
            <Route path="/share" element={<Shared />} />
            <Route path="/track/:id" element={<TrackPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </PlayerProvider>
    </PlaylistsProvider>
  )
}
