// NavBar.js
import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FaHome, FaSearch, FaSignOutAlt, FaUser, FaUserPlus, FaHeart } from 'react-icons/fa'; // Importa FaHeart
import "../components/navBar.css";
import MenuDesplegable from '../components/menu/menu';
import { FormattedMessage } from 'react-intl';

const links = [
    {
        name: <FormattedMessage id="home" />,
        icon: <FaHome />,
        href: "/home",
    },
    {
        name: <FormattedMessage id="button-search" />,
        icon: <FaSearch />,
        href: "/search",
    },
    {
        name: "Playlists", // Nombre del enlace
        icon: <FaHeart />, // Ícono de corazón
        href: "/playlists", // Ruta a la página de playlists
    },
];

const NavBar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [username, setUsername] = useState('');

    useEffect(() => {
        const storedUsername = localStorage.getItem('username');
        if (storedUsername) {
            setUsername(storedUsername);
        }
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('username');
        setUsername('');
        navigate('/');
    };

    return (
        <div className="navbar">
            <Link to="/home">
                <img className="imagen-logo" src="/logo.png" alt="Logo" />
            </Link>
            <div className="menu"> 
                {links.map((link, index) => (
                    <Link key={index} to={link.href} className="navbar-link">
                        {link.icon} {link.name}
                    </Link>
                ))}
                {username && (
                    <div className="username-nav"><FaUser /> {username}</div>
                )}
                {username ? (
                    <button onClick={handleLogout} className="navbar-link">
                        <FaSignOutAlt />
                    </button>
                ) : (
                    <Link to="/login" className="navbar-link">
                        <FaUser /> <FormattedMessage id="login" />
                    </Link>
                )}
                { !username && (
                    <Link to="/register" className="navbar-link">
                        <FaUserPlus /> <FormattedMessage id="register" />
                    </Link>
                )}
            </div>
            <MenuDesplegable links={links} username={username} handleLogout={handleLogout} />
        </div>
    );
};

export default NavBar;
