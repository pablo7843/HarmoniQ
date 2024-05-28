import React from 'react';
import { Link } from 'react-router-dom';
import { FaExclamationCircle } from 'react-icons/fa';
import './NotFound.css'
import { FormattedMessage } from 'react-intl';

const NotFoundPage = () => {
  return (
    <div className="not-found-container">
      <FaExclamationCircle className="error-icon" />
      <h1>Error 404</h1>
      <p><FormattedMessage id='not-found' /></p>
      <Link to="/"><FormattedMessage id='return' /></Link>
    </div>
  );
};

export default NotFoundPage;
