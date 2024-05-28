import React from 'react';
import { Link } from 'react-router-dom';
import { FormattedMessage } from 'react-intl';
import LanguageSelector from '../languages/languageSelector';
import './footer.css'; 

const Footer = ({ onLanguageChange }) => {
    const handleChangeLanguage = (newLocale) => {
        onLanguageChange(newLocale);
    };

    return (
        <footer className="footer">
            <div className="footer-content">
                <div className="footer-section 1">
                    <h3><FormattedMessage id="language" /></h3>
                    <LanguageSelector onChange={onLanguageChange} />
                </div>
                <div className="footer-section">
                    <h3><FormattedMessage id="links" /></h3><br />
                    <ul className='footer-links'>
                        <li><Link to="/home"><FormattedMessage id="home" /></Link></li>
                        <li><Link to="/search"><FormattedMessage id="search-song" /></Link></li>
                        <li><a href="/playlists"><FormattedMessage id="library" /></a></li>
                    </ul>
                </div>
                <div className="footer-section">
                    <h3><FormattedMessage id="contact" /></h3><br />
                    <div className="footer-section-iconos">
                        <a href="#" target="_blank">
                            <img className='iconos' src="/gmail.png"/>
                        </a>
                        <a href="#" target="_blank">
                            <img className='iconos' src="/instagram.png"/>
                        </a>
                        <a href="#" target="_blank">
                            <img className='iconos' src="/youtube.png"/>
                        </a>
                    </div>
                </div>
            </div>
            <div className="footer-bottom">
                <p>&copy; 2024 Harmoniq</p>
            </div>
        </footer>
    );
};

export default Footer;
