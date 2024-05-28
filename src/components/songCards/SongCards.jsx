import React, { useEffect, useState } from 'react';
import '../songCards/songCards.css';
import { FormattedMessage } from 'react-intl';
import { handleSaveSong } from './songActions';  // Importa las funciones
import { supabase } from '../supaClient'; // Importa tu cliente de Supabase
import { injectIntl } from 'react-intl';

export const SongCards = ({ secondSearch, intl  }) => {
  const [error, setError] = useState(null);
  const [user, setUser] = useState('');
  const [messages, setMessages] = useState({}); // Estado para manejar mensajes de confirmación
  const [showPlaylistMenu, setShowPlaylistMenu] = useState(false);
  const [selectedPlaylist, setSelectedPlaylist] = useState(''); // Estado para almacenar la playlist seleccionada
  const [playlistOptions, setPlaylistOptions] = useState([]); // Estado para almacenar las opciones de playlist

  useEffect(() => {
    const storedUsername = localStorage.getItem('username');
    if (storedUsername) {
      setUser(storedUsername);
    }

    // Obtener las playlists disponibles utilizando la función get_playlists
    async function fetchPlaylists() {
      try {
        const { data, error } = await supabase.rpc('get_playlists');
        if (error) {
          throw error;
        }
        console.log(data)
        setPlaylistOptions(data.map(row => row.playlist_name));
        console.log(setPlaylistOptions) // Cambiar aquí al nombre de la columna que representa el nombre de la tabla
      } catch (error) {
        console.error('Error al obtener las playlists:', error.message);
      }
    }

    fetchPlaylists();
  }, []);

  const handleSaveWithPlaylist = (song) => {
    if (playlistOptions.length > 0) {
      setShowPlaylistMenu(true);
    }
    handleSaveSong(song, user, selectedPlaylist, setMessages, setError, intl);
  };

  const calcularMinutosSegundos = (milliseconds) => {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };



  if (!user) {
    return <p><FormattedMessage id="must-loged" /></p>;
  }

  return (
    <div className='container'>
      {secondSearch.map((song, i) => (
        <div key={i}>
          <div className="cancion">
            <img src={song.data.albumOfTrack.coverArt.sources[0].url} alt="Portada del álbum"/>
            <h2>{song.data.name}</h2>
            <h3>{song.data.artists.items[0].profile.name}</h3>
            <p><FormattedMessage id="duration" />: {calcularMinutosSegundos(song.data.duration.totalMilliseconds)}</p>
            <br />
            <button onClick={() => handleSaveWithPlaylist(song)}><FormattedMessage id="save-song" /></button>
            {showPlaylistMenu && (
              <select value={selectedPlaylist} onChange={(e) => setSelectedPlaylist(e.target.value)}>
                <option value="">Select Playlist</option>
                {playlistOptions.map((playlistName, index) => (
                  <option key={index} value={playlistName}>{playlistName}</option>
                ))}
              </select>
            )}
            {messages[song.data.id] && <p>{messages[song.data.id]}</p>}
          </div>
        </div>
      ))}
      {error && <p>{error}</p>}
    </div>
  );
};

export default injectIntl(SongCards);