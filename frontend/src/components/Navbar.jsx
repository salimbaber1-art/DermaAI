import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useState } from 'react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { isDark, toggle } = useTheme();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/about', label: 'About' },
    { to: '/contact', label: 'Contact' },
  ];

  return (
    <nav className="navbar-custom px-3 px-lg-4 d-flex align-items-center">
      <div className="container-xl d-flex align-items-center justify-content-between w-100">
        {/* Logo */}
        <Link to="/" className="d-flex align-items-center gap-2 text-decoration-none">
          <div style={{
            width: 38, height: 38, borderRadius: 10,
            background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(21,101,192,0.3)'
          }}>
            <i className="bi bi-activity text-white" style={{ fontSize: 18 }}></i>
          </div>
          <div>
            <span style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: '1.15rem', color: 'var(--primary)', lineHeight: 1 }}>
              Derma<span style={{ color: 'var(--accent)' }}>AI</span>
            </span>
            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', letterSpacing: '0.05em', lineHeight: 1 }}>
              Skin Analysis Platform
            </div>
          </div>
        </Link>

        {/* Desktop nav */}
        <div className="d-none d-lg-flex align-items-center gap-1">
          {navLinks.map(link => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              style={({ isActive }) => ({
                padding: '6px 16px',
                borderRadius: 8,
                fontSize: '0.92rem',
                fontWeight: 500,
                color: isActive ? 'var(--primary)' : 'var(--text-secondary)',
                background: isActive ? 'var(--surface-3)' : 'transparent',
                textDecoration: 'none',
                transition: 'var(--transition)',
              })}
            >
              {link.label}
            </NavLink>
          ))}
          {user && (
            <NavLink
              to="/dashboard"
              style={({ isActive }) => ({
                padding: '6px 16px',
                borderRadius: 8,
                fontSize: '0.92rem',
                fontWeight: 500,
                color: isActive ? 'var(--primary)' : 'var(--text-secondary)',
                background: isActive ? 'var(--surface-3)' : 'transparent',
                textDecoration: 'none',
                transition: 'var(--transition)',
              })}
            >
              Dashboard
            </NavLink>
          )}
        </div>

        {/* Right section */}
        <div className="d-none d-lg-flex align-items-center gap-2">
          {/* Dark mode toggle */}
          <button
            onClick={toggle}
            style={{
              width: 38, height: 38, borderRadius: 9,
              border: '1.5px solid var(--border)',
              background: 'var(--surface)',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'var(--transition)',
              fontSize: 15
            }}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            <i className={`bi bi-${isDark ? 'sun' : 'moon-stars'}`}></i>
          </button>

          {user ? (
            <div className="d-flex align-items-center gap-2">
              <Link to="/profile" style={{
                padding: '6px 14px',
                borderRadius: 9,
                background: 'var(--surface-3)',
                fontSize: '0.88rem',
                color: 'var(--primary)',
                fontWeight: 600,
                display: 'flex', alignItems: 'center', gap: 6,
                border: '1px solid var(--border)',
                textDecoration: 'none',
                transition: 'var(--transition)'
              }}>
                <i className="bi bi-person-circle"></i>
                {user.first_name || user.username}
              </Link>
              <button
                onClick={handleLogout}
                className="btn-outline-custom"
                style={{ padding: '6px 14px', fontSize: '0.88rem' }}
              >
                <i className="bi bi-box-arrow-right"></i>
                Logout
              </button>
            </div>
          ) : (
            <div className="d-flex gap-2">
              <Link to="/login" className="btn-outline-custom" style={{ padding: '7px 18px', fontSize: '0.9rem' }}>
                Sign In
              </Link>
              <Link to="/register" className="btn-primary-custom" style={{ padding: '7px 18px', fontSize: '0.9rem' }}>
                Get Started
              </Link>
            </div>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          className="d-lg-none"
          style={{ border: 'none', background: 'none', fontSize: 22, color: 'var(--text-primary)', cursor: 'pointer' }}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <i className={`bi bi-${menuOpen ? 'x-lg' : 'list'}`}></i>
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div style={{
          position: 'absolute', top: 'var(--navbar-h)', left: 0, right: 0,
          background: 'var(--glass-bg)', backdropFilter: 'var(--glass-blur)',
          borderBottom: '1px solid var(--border)',
          padding: '16px 24px',
          display: 'flex', flexDirection: 'column', gap: 4
        }}>
          {navLinks.map(link => (
            <Link key={link.to} to={link.to} onClick={() => setMenuOpen(false)}
              style={{ padding: '10px 0', color: 'var(--text-primary)', fontWeight: 500 }}>
              {link.label}
            </Link>
          ))}
          {user && (
            <Link to="/dashboard" onClick={() => setMenuOpen(false)}
              style={{ padding: '10px 0', color: 'var(--text-primary)', fontWeight: 500 }}>
              Dashboard
            </Link>
          )}
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12, marginTop: 8, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {user ? (
              <button onClick={() => { handleLogout(); setMenuOpen(false); }} className="btn-outline-custom">
                <i className="bi bi-box-arrow-right"></i> Logout
              </button>
            ) : (
              <>
                <Link to="/login" onClick={() => setMenuOpen(false)} className="btn-outline-custom">Sign In</Link>
                <Link to="/register" onClick={() => setMenuOpen(false)} className="btn-primary-custom">Get Started</Link>
              </>
            )}
            <button onClick={toggle} className="btn-outline-custom">
              <i className={`bi bi-${isDark ? 'sun' : 'moon-stars'}`}></i>
              {isDark ? 'Light Mode' : 'Dark Mode'}
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
