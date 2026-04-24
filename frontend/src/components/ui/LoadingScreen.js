import React from 'react';

const LoadingScreen = ({ message = 'Loading...' }) => (
  <div style={{
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'var(--bg-primary)',
    gap: '20px',
  }}>
    {/* Logo */}
    <div style={{
      fontFamily: 'var(--font-display)',
      fontSize: '1.5rem',
      fontWeight: 800,
      background: 'var(--gradient-primary)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      backgroundClip: 'text',
      marginBottom: '8px',
    }}>
      InterviewAI
    </div>

    {/* Spinner */}
    <div style={{
      width: '40px',
      height: '40px',
      border: '3px solid rgba(124, 106, 247, 0.15)',
      borderTopColor: 'var(--accent-primary)',
      borderRadius: '50%',
      animation: 'spin 0.8s linear infinite',
    }} />

    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{message}</p>
  </div>
);

export default LoadingScreen;
