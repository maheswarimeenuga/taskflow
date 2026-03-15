// src/pages/NotFound.jsx
import React from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#f8fafc',
      padding: '20px'
    }}>
      <h1 style={{ fontSize: '48px', color: '#1e293b', marginBottom: '20px' }}>404</h1>
      <p style={{ fontSize: '18px', color: '#64748b', marginBottom: '30px' }}>
        Page not found
      </p>
      <Link to="/">
        <button style={{
          padding: '12px 24px',
          background: '#4f46e5',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          fontSize: '16px',
          fontWeight: '600',
          cursor: 'pointer'
        }}>
          Go to Homepage
        </button>
      </Link>
    </div>
  );
};

export default NotFound;