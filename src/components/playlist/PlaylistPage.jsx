import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import "./Playlist.css";

// Define los iframes para cada playlist
const playlistIframes = {
  "37i9dQZF1DWXRqgorJj26U": "https://open.spotify.com/embed/playlist/37i9dQZF1DWXRqgorJj26U?utm_source=generator",
  "37i9dQZF1DXbTxeAdrVG2l": "https://open.spotify.com/embed/playlist/37i9dQZF1DXbTxeAdrVG2l?utm_source=generator",
  "37i9dQZF1EVHGWrwldPRtj": "https://open.spotify.com/embed/playlist/37i9dQZF1EVHGWrwldPRtj?utm_source=generator"
};

const PlaylistPage = () => {
  const { playlistId } = useParams();
  const [error] = useState(null);

  // Verifica si la ID de la playlist está definida en el objeto de iframes
  const playlistIframeSrc = playlistIframes[playlistId];

  if (!playlistIframeSrc) {
    return (
      <div className="playlist-page">
        <p>Error: Playlist ID not found</p>
      </div>
    );
  }

  return (
    <div className="playlist-page">
      <div className="playlist-derecha">
        <div className="derecha-arriba">
        </div>
        <div className="playlist-container">
          <iframe
            style={{ borderRadius: '12px' }}
            src={playlistIframeSrc}
            width="100%"
            height="352"
            frameBorder="0"
            allowFullScreen=""
            title="iframe-lyrics"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
          ></iframe>
        </div>
        {error && <p>{error}</p>}
      </div>
    </div>
  );
};

export default PlaylistPage;
