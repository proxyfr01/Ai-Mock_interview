import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/interview/setup', label: 'New Interview' },
    { path: '/history', label: 'History' },
  ];

  const isActive = (path) => location.pathname === path;

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <nav style={{
      position: 'sticky',
      top: 0,
      zIndex: 100,
      padding: '0 24px',
      height: '64px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      background: 'rgba(5, 5, 8, 0.85)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      borderBottom: '1px solid var(--border-subtle)',
    }}>
      {/* Logo */}
      <Link to="/dashboard" style={{ textDecoration: 'none' }}>
        <span style={{
          fontFamily: 'var(--font-display)',
          fontSize: '1.2rem',
          fontWeight: 800,
          background: 'var(--gradient-primary)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
        }}>
          InterviewAI
        </span>
      </Link>

      {/* Desktop Nav */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
        {navLinks.map((link) => (
          <Link
            key={link.path}
            to={link.path}
            style={{
              padding: '6px 14px',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.875rem',
              fontWeight: 500,
              color: isActive(link.path) ? 'var(--text-primary)' : 'var(--text-secondary)',
              background: isActive(link.path) ? 'var(--bg-card)' : 'transparent',
              textDecoration: 'none',
              transition: 'all var(--transition-fast)',
              fontFamily: 'var(--font-display)',
            }}
          >
            {link.label}
          </Link>
        ))}
      </div>

      {/* Right: Profile + Logout */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <Link to="/profile" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          textDecoration: 'none',
          padding: '6px 12px',
          borderRadius: 'var(--radius-md)',
          transition: 'background var(--transition-fast)',
        }}>
          {/* Avatar */}
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            background: 'var(--gradient-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            fontSize: '0.85rem',
            color: 'white',
          }}>
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', fontFamily: 'var(--font-display)' }}>
            {user?.name?.split(' ')[0]}
          </span>
        </Link>

        <button
          onClick={handleLogout}
          className="btn btn-secondary btn-sm"
          style={{ fontSize: '0.8rem' }}
        >
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
