import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaSignOutAlt, FaUser, FaUserPlus } from 'react-icons/fa'; 
import { FormattedMessage } from 'react-intl';
import './menu.css'; 

const MenuDesplegable = ({ links, username, handleLogout }) => {
  const [menuVisible, setMenuVisible] = useState(false);
  const [imageRotated, setImageRotated] = useState(false);

  const toggleMenu = () => {
    setMenuVisible(!menuVisible);
    setImageRotated(!imageRotated);
  };

  return (
    <div className='menu-desplegable'>
      <div className="boton-menu" onClick={toggleMenu}>
        <img src="/desplegable.png" alt='' className={`img-desplegable ${imageRotated ? 'rotated' : ''}`} />
      </div>
      <nav id="menu" className={menuVisible ? 'visible' : ''}>
        <ul>
          {links.map((link, index) => (
            <li key={index}>
              <Link to={link.href} className="menu-link">
                {link.icon} {link.name}
              </Link>
            </li>
          ))}
          {username && (
            <li className="username"><FaUser /> {username}</li>
          )}
          {username ? (
            <li>
              <button onClick={handleLogout} className="menu-link">
                <FaSignOutAlt />
              </button>
            </li>
          ) : (
            <li>
              <Link to="/login" className="menu-link">
                <FaUser /> <FormattedMessage id="login" />
              </Link>
            </li>
          )}
          {!username && ( // Condición para que el enlace de registro se muestre solo si el usuario no está logueado
            <li>
              <Link to="/register" className="menu-link">
                <FaUserPlus /> <FormattedMessage id="register" />
              </Link>
            </li>
          )}
        </ul>
      </nav>
    </div>
  );
};

export default MenuDesplegable;
