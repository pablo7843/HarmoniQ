import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom'; // Importa Link desde react-router-dom
import { supabase } from '../supaClient'; // Importa la instancia de supabase
import SliderHome from '../slider-home/slider-home';

import { FormattedMessage } from 'react-intl';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMusic } from '@fortawesome/free-solid-svg-icons';
import "../home/home.css";

const Home = () => {
  const [playlists, setPlaylists] = useState([]);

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

  const items = [
    <div>Slide 1</div>,
    <div>Slide 2</div>,
    <div>Slide 3</div>,
  ];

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
    <>
      <div className="imagen-grande">
        <h1><FormattedMessage id="listen" /></h1>
        <Link to="/search"><FormattedMessage id="click" /></Link>
        <img src="/imagen-grande.jpg" alt=''/>
      </div>
      <div className="contenedor grid-layout">
        <div className="izquierda">
          <SliderHome items={items} />
        </div>
        <div className="derecha">
          <div className="contenedor-grid">
            <div className="izquierda1 grid"><FormattedMessage id="albums" /></div>
            <Link to="/playlists"><div className="izquierda2 grid"><img src="/icono-mas.png" alt='' /></div></Link>

            {playlists.slice(0, 4).map((playlist, index) => (
              <div className={`izquierda${index + 3} grid album`} key={index}>

                <Link to={`/favorites/${playlist}`}>
                  
                  <FontAwesomeIcon icon={faMusic} style={{ color: stringToColor(playlist) }}/>
                  <p>{playlist}</p>
                </Link>
              </div>
            ))}
            {playlists.length >= 4 && (
              <div className="ver-mas-container">
                <div className="ver-mas" colSpan="2">
                  <Link to='/playlists'><FormattedMessage id="view-more" /></Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Home;
