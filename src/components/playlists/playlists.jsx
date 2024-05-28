import React, { useState, useEffect } from 'react';
import { supabase } from '../supaClient';
import { useNavigate } from 'react-router-dom';
import './playlists.css';
import { FormattedMessage } from 'react-intl';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMusic } from '@fortawesome/free-solid-svg-icons';

const Playlists = () => {
  const [playlistName, setPlaylistName] = useState('');
  const [error, setError] = useState(null);
  const [playlists, setPlaylists] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchPlaylists() {
      try {
        const { data, error } = await supabase.rpc('get_playlists');
        if (error) {
          throw error;
        }
        setPlaylists(data.map(row => row.playlist_name));
      } catch (error) {
        console.error('Error al obtener las playlists:', error.message);
      }
    }

    fetchPlaylists();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (!playlistName.trim()) {
        setError('El nombre de la playlist no puede estar vacío');
        return;
      }

      const { data, error } = await supabase
        .rpc('create_playlist_table', { playlist_name: playlistName.toLowerCase() });

      if (error) {
        throw error;
      }

      console.log(`Tabla "${playlistName}" creada con éxito`);
      window.location.reload();
    } catch (error) {
      console.error('Error al crear la tabla:', error.message);
      setError('Error al crear la tabla');
    }
  };

  const handleInputChange = (e) => {
    setPlaylistName(e.target.value);
    setError(null);
  };

  const handlePlaylistClick = (playlistName) => {
    navigate(`/favorites/${playlistName}`);
  };

  // funcion que coge el nombre de la playlist y lo transforma a hexadecimal para ponerle un color de nota
  // distinto a cada una y que se reconozcan.
  const stringToColor = (str) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    let color = '#';
    for (let i = 0; i < 3; i++) {
      const value = (hash >> (i * 8)) & 0xFF;
      color += ('00' + value.toString(16)).substr(-2);
    }
    return color;
  };

  return (
    <div className="playlists-container"> 
      <div className="playlist-list"> 
        <h2><FormattedMessage id='list-playlist' /></h2>
        <div className="contenedor-playlist">
          {playlists.map((playlist, index) => (
            <div key={index} className="nombre-playlist" onClick={() => handlePlaylistClick(playlist)}>
              <FontAwesomeIcon icon={faMusic} style={{ color: stringToColor(playlist) }} />
              <p>{playlist}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="playlist-form">
        <h2><FormattedMessage id='new-playlist' /></h2>
        <form onSubmit={handleSubmit}>
          <label htmlFor="nombrePlaylist"><FormattedMessage id='new-playlist' />:</label>
          <input 
            type="text" 
            id="nombrePlaylist" 
            value={playlistName} 
            onChange={handleInputChange} 
          />
          <button type="submit"><FormattedMessage id='new-playlist-button' /></button>
        </form>
        {error && <p className="error-message">{error}</p>}
      </div>
    </div>
  );
};

export default Playlists;
