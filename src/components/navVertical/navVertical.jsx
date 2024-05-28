import React, { useState, useEffect } from "react";
import { Link, useNavigate } from 'react-router-dom';
import { FaHome, FaSearch, FaSignOutAlt, FaUser, FaHeart, FaUserPlus, FaBars, FaTimes } from 'react-icons/fa'; 
import "./navVertical.css";
import { FormattedMessage } from 'react-intl';

const VerticalNavBar = () => {
    const navigate = useNavigate();
    const [username, setUsername] = useState('');
    const [isCollapsed, setIsCollapsed] = useState(true);
    const [isFullyCollapsed] = useState(false);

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
        window.location.reload();
    };

    return (
        <div className={`navbar-vertical ${isCollapsed ? 'collapsed' : ''} ${isFullyCollapsed ? 'fully-collapsed' : ''}`}>
            <button className="toggle-button" onClick={() => setIsCollapsed(!isCollapsed)}>
                {isCollapsed ? <FaBars /> : <FaTimes />}
            </button>
            {!isFullyCollapsed && (
                <>
                    <Link to="/home" className="navbar-logo">
                        <img className="imagen-logo" src="/logo.png" alt="Logo" />
                    </Link>
                    <div className="menu-vertical"> 
                        <Link to="/home" className="navbar-linkVertical">
                            <FaHome /> <FormattedMessage id="home" />
                        </Link>
                        <Link to="/search" className="navbar-linkVertical">
                            <FaSearch /> <FormattedMessage id="button-search" />
                        </Link>
                        {username && (
                            <>
                                <div className="username-navVertical"><FaUser /> {username}</div>
                                <Link to="/playlists" className="navbar-linkVertical">
                                    <FaHeart /> Playlists
                                </Link>
                                <button onClick={handleLogout} className="navbar-linkVertical">
                                    <FaSignOutAlt />
                                </button>
                            </>
                        )}
                        {!username && (
                            <>
                                <Link to="/login" className="navbar-linkVertical">
                                    <FaUser /> <FormattedMessage id="login" />
                                </Link>
                                <Link to="/register" className="navbar-linkVertical">
                                    <FaUserPlus /> <FormattedMessage id="register" />
                                </Link>
                            </>
                        )}
                    </div>
                </>
            )}
        </div>
    );
};

export default VerticalNavBar;
