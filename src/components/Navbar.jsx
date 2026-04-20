import { NavLink, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

const links = [
  { to: '/', label: 'Dashboard' },
  { to: '/tasks', label: 'Task Manager' },
  { to: '/analytics', label: 'Analytics' },
];

const Navbar = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully.');
    navigate('/login');
  };

  return (
    <header className="top-nav glass-card">
      <div className="brand-block">
        <div className="brand-mark" aria-hidden="true">
          L
        </div>
        <div>
          <h1 className="brand-title">Luxura Tasks</h1>
          <p className="brand-subtitle">Precision. Consistency. Momentum.</p>
        </div>
      </div>

      <nav className="nav-links" aria-label="Main navigation">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="nav-actions">
        <button type="button" className="btn ghost" onClick={toggleTheme}>
          {theme === 'dark' ? 'Light Surface' : 'Dark Surface'}
        </button>
        <span className="user-chip" title={user?.email}>
          {user?.name}
        </span>
        <button type="button" className="btn gold" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </header>
  );
};

export default Navbar;
