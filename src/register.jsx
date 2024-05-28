import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './register.css';
import { FormattedMessage } from 'react-intl';
import { registerUser } from './components/users';

const RegisterPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [repeatPassword, setRepeatPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();

    if (password !== repeatPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }

    // Llama a la función registerUser
    const status = await registerUser(email, password);

    if (status.success) {
      // Redirigir a la página de Home si el registro es exitoso
      navigate('/');
      window.location.reload();
    } else {
      setError(status.errorText || 'Error al registrar el usuario');
    }
  };

  return (
    <div className="register-page">
      <h2><FormattedMessage id="register" /></h2>
      <form onSubmit={handleRegister}>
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
        <div className="form-group">
          <label htmlFor="repeat-password"><FormattedMessage id="again-pass" />:</label>
          <input
            type="password"
            id="repeat-password"
            value={repeatPassword}
            onChange={(e) => setRepeatPassword(e.target.value)}
          />
        </div>
        <button className="register-button" type="submit"><FormattedMessage id="register" /></button>
        {error && <p className="error-message">{error}</p>}
      </form>
    </div>
  );
};

export default RegisterPage;
