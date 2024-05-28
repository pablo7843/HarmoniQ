import { supabase } from '../supaClient';  // Importa tu cliente de Supabase
import { v4 as uuidv4 } from 'uuid';

export const handleSaveSong = async (song, user, playlist, setMessages, setError, intl) => {
  if (!user) {
    setError('Debes estar logueado para añadir canciones');
    return;
  }

  const songId = uuidv4(); // Genera un UUID único para la canción

  const songData = {
    id: songId,
    title: song.data.name,
    artist: song.data.artists.items[0].profile.name,
    duration: song.data.duration.totalMilliseconds,
    imageUrl: song.data.albumOfTrack.coverArt.sources[0].url,
    idSong: song.data.id,
    uriSong: song.data.uri
  };

  try {
    // Insertamos los datos en la tabla de canciones especificada por el usuario
    await supabase.from(playlist).insert([songData]);

    console.log('Canción guardada correctamente');
    setMessages(prev => ({
      ...prev,
      [song.data.id]: '¡Canción guardada con éxito!'
    }));
    

    // Eliminar el mensaje después de 4 segundos
    setTimeout(() => {
      setMessages(prev => {
        const newMessages = { ...prev };
        delete newMessages[song.data.id];
        return newMessages;
      });
    }, 4000);

  } catch (error) {
    console.error(error);
  }
};

