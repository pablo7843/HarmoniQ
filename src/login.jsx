import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';
import './login.css';
import { FormattedMessage } from 'react-intl';
import { loginUser } from './components/users'; // Importa la función loginUser

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const status = await loginUser(email, password);
      if (status.success) {
        navigate('/');
        window.location.reload();
      } else {
        setError(status.errorText || 'Usuario o contraseña incorrectos');
      }
    } catch (err) {
      console.error('Error en el inicio de sesión:', err);
      setError('Error al iniciar sesión. Por favor, inténtalo de nuevo.');
    }
  };

  return (
    <div className="login-page">
      <h2><FormattedMessage id="login" /></h2>
      <form onSubmit={handleLogin}>
        <div className="form-group">
          <label htmlFor="email"><FormattedMessage id="user" />:</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label htmlFor="password"><FormattedMessage id="password" />:</label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <button className='login-button' type="submit"><FormattedMessage id="login" /></button>
        <Link to="/register" className='link-registro'><FormattedMessage id="dont-have" /></Link>
        {error && <p className="error-message">{error}</p>}
      </form>
    </div>
  );
};

export default LoginPage;
