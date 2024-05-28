import React, { useState } from 'react';
import './style.css';

const LanguageSelector = ({ onChange }) => {
  const [selectedLanguage, setSelectedLanguage] = useState('es');

  const handleSelect = (lang) => {
    setSelectedLanguage(lang);
    onChange(lang);
  };

  return (
    <div className="language-selector">
      <div className="selected-language">
        <img src={`/flags/${selectedLanguage}.png`} alt={selectedLanguage} />
      </div>
      
      <ul className="language-options">
        <li onClick={() => handleSelect('en')}>
          <img src="/flags/en.png" alt="English" /> English
        </li>
        <li onClick={() => handleSelect('es')}>
          <img src="/flags/es.png" alt="Español" /> Español
        </li>
        <li onClick={() => handleSelect('val')}>
          <img src="/flags/val.png" alt="Valencià" /> Valencià
        </li>
      </ul>
    </div>
  );
};

export default LanguageSelector;
