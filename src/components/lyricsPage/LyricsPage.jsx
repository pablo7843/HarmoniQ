import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import './Lyricscss.css';
import { supabase } from '../supaClient';
import { FormattedMessage } from 'react-intl';

const LyricsPage = () => {
  const { playlistName, songId } = useParams();
  const [lyrics, setLyrics] = useState([]);
  const [error, setError] = useState(null);
  const [songData, setSongData] = useState(null);

  useEffect(() => {
    const fetchLyrics = async () => {
      try {
        const response = await fetch(`/api/spotify?id=${encodeURIComponent(songId)}`);
        const result = await response.json();
        if (result.lyrics && result.lyrics.lines) {
          setLyrics(result.lyrics.lines);
        } else {
          setError('No se encontraron letras para esta canción.');
        }
      } catch (error) {
        console.error('Error fetching lyrics:', error);
        setError('Error fetching lyrics');
      }
    };

    fetchLyrics();
  }, [songId]);

  useEffect(() => {
    const fetchSongData = async () => {
      try {
        const { data, error } = await supabase
          .from(playlistName) 
          .select('*')
          .eq('idSong', songId)
          .single();
        
        if (error) {
          throw error;
        }

        setSongData(data);
      } catch (error) {
        console.error('Error fetching song data:', error);
        setError('Error fetching song data');
      }
    };

    fetchSongData();
  }, [playlistName, songId]);

  return (
    <div className="lyrics-page">
      {songData && ( 
        <div className="song-details">        
          <div className="spotify-player">
            <iframe
              src={`https://open.spotify.com/embed/track/${songId}?utm_source=generator`}
              width="100%"
              title="iframe-lyrics"
              height="352"
              frameBorder="0"
              allowFullScreen=""
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
              style={{ borderRadius: '12px' }}
            ></iframe>
          </div>
          <Link className='return-button' to={`/favorites/${playlistName}`}><FormattedMessage id='return' /></Link>
        </div>
      )}
      <div className="lyrics-container">
        {error ? (
          <p>{error}</p>
        ) : (
          <div>
            {lyrics.map((line, index) => (
              <p key={index} className="lyrics-line">{line.words}</p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default LyricsPage;
