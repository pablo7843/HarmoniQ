import React, { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom'; // Usa useNavigate en lugar de useHistory
import './favorites.css';
import VerticalNavBar from '../navVertical/navVertical';
import { supabase } from '../supaClient';
import { FormattedMessage } from 'react-intl';

const FavoritesPage = () => {
  const { playlistName } = useParams(); // Usa useParams para obtener el nombre de la playlist

  const navigate = useNavigate(); // Usa useNavigate para redirigir después de eliminar
  
  const [favoriteSongs, setFavoriteSongs] = useState([]);
  const [error, setError] = useState(null);
  const [songCount, setSongCount] = useState(0);
  const [isEditing, setIsEditing] = useState(false);

  const [sortBy, setSortBy] = useState(null);

  useEffect(() => {
    const fetchSongs = async () => {
      try {
        let { data: songs, error } = await supabase
          .from(playlistName) // Usa el nombre de la playlist en la consulta
          .select('*');

        if (error) {
          throw error;
        }

        setFavoriteSongs(songs);
        setSongCount(songs.length); // Actualiza el contador de canciones
      } catch (error) {
        console.error('Error fetching songs:', error);
        setError('Error fetching songs');
      }
    };

    fetchSongs();
  }, [playlistName]); // Ejecuta el efecto cuando cambia playlistName

  const handleRemoveSong = async (songId) => {
    try {
      await supabase
        .from(playlistName) // Usa el nombre de la playlist en la consulta
        .delete()
        .eq('id', songId);

      // Actualiza la lista de canciones y el contador
      setFavoriteSongs(favoriteSongs.filter(song => song.id !== songId));
      setSongCount(songCount - 1);

      console.log('Canción eliminada de favoritos');
    } catch (error) {
      setError('Hubo un error al eliminar la canción de favoritos.');
      console.error(error);
    }
  };

  const handleRemovePlaylist = async () => {
    const confirmed = window.confirm('¿Estás seguro de que deseas eliminar esta playlist?');
    if (confirmed) {
      try {
        await supabase.rpc('delete_playlist', { playlist_name: playlistName });

        console.log('Playlist eliminada con éxito');
        navigate('/playlists');
      } catch (error) {
        setError('Hubo un error al eliminar la playlist.');
        console.error(error);
      }
    }
  };

  const redirectToSpotify = (uri) => {
    window.open(uri, '_blank'); // Abre el enlace en una nueva pestaña
  };

  const calcularMinutosSegundos = (milliseconds) => {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  const handleSortBy = (event) => {
    setSortBy(event.target.value);
    const key = event.target.value;
    const sortedSongs = [...favoriteSongs];

    sortedSongs.sort((a, b) => {
      if (a[key] < b[key]) return -1;
      if (a[key] > b[key]) return 1;
      return 0;
    });

    setFavoriteSongs(sortedSongs);
  };

  return (
    <div className="favorites-page">
      <div className="favorites-izquierda"><VerticalNavBar /></div>
      <div className="favorites-derecha">
        <div className="derecha-arriba">
          <img src="/favoritos.png" alt="" />
          <div className="datos-canciones">
            <h1>{playlistName}</h1>
            <p><FormattedMessage id="total-songs" />: {songCount}</p>
          </div>
          <div className="estados-botones">
            <div className="ordenamiento">
            <select value={sortBy} onChange={handleSortBy}>
               <option disabled selected value=""> {/*asi la opcion de elegir ordenar por esta desactivada y el usuario se centra en las otras 3 opciones */}
                <FormattedMessage id="sort-by" />
              </option>
              <option value="title"><FormattedMessage id="title" /></option>
              <option value="artist"><FormattedMessage id="artist" /></option>
              <option value="duration"><FormattedMessage id="duration" /></option>
            </select>
            </div>
            <div className="editar-canciones">
              <button className='editar-lista' onClick={() => setIsEditing(!isEditing)}><FormattedMessage id="edit-button" /></button>
              <button className='borrar-lista' onClick={handleRemovePlaylist}><FormattedMessage id="delete-playlist" /></button>
            </div>
          </div>
        </div>
        <div className="favorites-container">
          {favoriteSongs.map(song => (
            <div key={song.id} className="favorite-item">
              <div className="datos-derecha">
                <img src={song.imageUrl} alt={`Portada de ${song.title}`} />
                <h2>{song.title}</h2>
              </div>
              {isEditing ? (
                <div className="eliminar-canciones">
                  <button onClick={() => handleRemoveSong(song.id)}><FormattedMessage id="delete-button" /></button>
                </div>
              ) : (
                <div className="datos-izquierda">
                  <h3>{song.artist}</h3>
                  <p><FormattedMessage id="duration" />: {calcularMinutosSegundos(song.duration)}</p>
                  <Link to={`/favorites/${playlistName}/${song.idSong}/${song.title}`}><FormattedMessage id='play-song' /></Link>
                  <button onClick={() => redirectToSpotify(song.uriSong)} style={{ background: 'none', border: 'none', color: 'blue', textDecoration: 'underline', cursor: 'pointer' }}>
                    Spotify
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
        {error && <p>{error}</p>}
      </div>
    </div>
  );
};

export default FavoritesPage;
