import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FormattedMessage } from 'react-intl';
import "./slider-home.css";

const SliderHome = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const slides = [
    { 
      image: "/portadas/classic.png", 
      altText: <FormattedMessage id="classic" />,
      playlistId: "37i9dQZF1DWXRqgorJj26U" // ID de la playlist clásica
    },
    {
      image: "/portadas/ruta.png", 
      altText: <FormattedMessage id="rute" />,
      playlistId: "37i9dQZF1DXbTxeAdrVG2l" // ID de la playlist de vibes
    },
    { 
      image: "/portadas/temazos.png", 
      altText: <FormattedMessage id="hits" />,
      playlistId: "37i9dQZF1EVHGWrwldPRtj" // ID de la playlist de chill
    },
    { 
      image: "/portadas/vibes.png", 
      altText: <FormattedMessage id="vibes" />,
      playlistId: "37i9dQZF1DXbTxeAdrVG2l" // ID de la playlist de vibes
    },
  ];

  const handlePrev = () => {
    setCurrentIndex((prevIndex) => (prevIndex - 1 + slides.length) % slides.length);
  };

  const handleNext = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % slides.length);
  };

  return (
    <div className="slider-container">
      <div className="slider-frame-home">
        <button className="prev-button" onClick={handlePrev}>
          <img src="/flecha-reves.png" alt="Anterior" />
        </button>
        <ul style={{ transform: `translateX(-${currentIndex * 100}%)` }}>
          {slides.map((slide, index) => (
            <li key={index}>
              <div className="slide">
                <img src={slide.image} width={150} alt={slide.altText} />
                <p className='texto'>{slide.altText}
                  <Link to={`/playlist/${slide.playlistId}`}>
                    <br />
                    <button className='boton-texto'><FormattedMessage id="view-more" /></button>
                  </Link>
                </p>
              </div>
            </li>
          ))}
        </ul>
        <button className="next-button" onClick={handleNext}>
          <img src="/flecha.png" alt="Siguiente" />
        </button>
      </div>
    </div>
  );
};

export default SliderHome;
