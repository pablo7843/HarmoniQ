import React from 'react';
import { FormattedMessage } from 'react-intl';

const Album = ({ name, image, classNumber }) => {
  return (
    <div className={`izquierda${classNumber} grid album`}>
      <img src={image} alt={name} />
      {name}
    </div>
  );
};

const albums = [
    { id: 1, name: <FormattedMessage id="album" />, image: '/descarga.jpg' },
    { id: 2, name: <FormattedMessage id="album" />, image: '/descarga.jpg' },
  ];
  
  export { albums, Album };

