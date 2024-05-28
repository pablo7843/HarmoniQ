import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import NavBar from "./components/NavBar";
import Home from "./components/home/home";
import LoginPage from "./login";
import Search from "./components/search/search";
import Footer from './components/footer/footer';
import { useState, useEffect } from "react";
import { IntlProvider } from "react-intl";
import messages_es from './components/languages/messages_es.json';
import messages_en from './components/languages/messages_en.json';
import messages_val from './components/languages/messages_val.json';
import '../src/App.css';
import RegisterPage from "./register";
import FavoritesPage from "./components/favorites/favorites";
import LyricsPage from "./components/lyricsPage/LyricsPage";
import PlaylistPage from "./components/playlist/PlaylistPage";
import Playlists from "./components/playlists/playlists";
import NotFoundPage from "./components/NotFoundPage";

const App = () => {
  const [locale, setLocale] = useState(() => {
    const savedLocale = localStorage.getItem('locale');
    return savedLocale || 'es';
  });

  const messages = {
    'es': messages_es,
    'en': messages_en,
    'val': messages_val,
  };

  const handleLanguageChange = (newLocale) => {
    setLocale(newLocale);
    localStorage.setItem('locale', newLocale);
  };

  useEffect(() => {
    const savedLocale = localStorage.getItem('locale');
    if (savedLocale && savedLocale !== locale) {
      setLocale(savedLocale);
    }
  }, [locale]);

  const ConditionalNavBar = ({ onLanguageChange }) => {
    const location = useLocation();
    const showNavBar = !location.pathname.startsWith('/favorites/');
    return showNavBar ? <NavBar onLanguageChange={onLanguageChange} /> : null;
  };

  return (
    <IntlProvider locale={locale} messages={messages[locale]}>
      <div className="App">
        <Router>
          <ConditionalNavBar onLanguageChange={handleLanguageChange} />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/home" element={<Home />} />
            <Route path="/search" element={<Search />} />
            <Route path="/favorites/:playlistName" element={<FavoritesPage />} />
            <Route path="/favorites/:playlistName/:songId/:songTitle" element={<LyricsPage />} />
            <Route path="/playlists" element={<Playlists />} />
            <Route path="/playlist/:playlistId" element={<PlaylistPage />} />
            {/* Ruta comodín para redirigir a una página específica */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
          <Footer onLanguageChange={handleLanguageChange} />
        </Router>
      </div>
    </IntlProvider>
  );
};



export default App;
