import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV = [
  { to: '/admin', end: true, icon: 'bi-speedometer2', label: 'Overview' },
  { to: '/admin/students', icon: 'bi-people', label: 'Students' },
  { to: '/admin/courses', icon: 'bi-journal-bookmark', label: 'Courses' },
  { to: '/admin/enrollments', icon: 'bi-person-check', label: 'Enrollments' },
  { to: '/admin/payments', icon: 'bi-cash-coin', label: 'Payments' },
  { to: '/admin/announcements', icon: 'bi-megaphone', label: 'Announcements' },
  { to: '/admin/live-classes', icon: 'bi-camera-video', label: 'Live Classes' },
  { to: '/admin/certificates', icon: 'bi-award', label: 'Certificates' },
  { to: '/admin/pricing', icon: 'bi-tags', label: 'Pricing' },
  { to: '/admin/offers', icon: 'bi-megaphone-fill', label: 'Offers & Sales' },
  { to: '/admin/profile', icon: 'bi-person-circle', label: 'My Profile' }
];

const AdminLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => { setDrawerOpen(false); }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="portal-shell">
      {/* Mobile top bar */}
      <div className="portal-mobile-bar">
        <Link to="/admin" className="portal-mobile-brand">
          <span className="dwa-brand-mark">WFEA</span>
          <span className="portal-mobile-brand-text">
            <strong>Admin Panel</strong>
            <small>Wealth Financial Empowerment Academy</small>
          </span>
        </Link>
        <button
          className="portal-mobile-btn"
          aria-label="Open menu"
          onClick={() => setDrawerOpen(true)}
        >
          <i className="bi bi-list"></i>
        </button>
      </div>

      {/* Backdrop */}
      <div
        className={`portal-drawer-backdrop ${drawerOpen ? 'show' : ''}`}
        onClick={() => setDrawerOpen(false)}
      />

      <aside className={`portal-sidebar ${drawerOpen ? 'open' : ''}`}>
        <div className="portal-brand">
          <Link to="/admin" className="dwa-brand">
            <span className="dwa-brand-mark">WFEA</span>
            <span>
              Admin Panel
              <small>Wealth Financial Empowerment Academy</small>
            </span>
          </Link>
          <button
            className="portal-close-btn d-lg-none"
            aria-label="Close menu"
            onClick={() => setDrawerOpen(false)}
          >
            <i className="bi bi-x-lg"></i>
          </button>
        </div>

        <nav className="portal-nav">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `portal-nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setDrawerOpen(false)}
            >
              <i className={`bi ${item.icon}`}></i>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="portal-sidebar-footer">
          <div className="portal-user-mini">
            <div className="portal-avatar overflow-hidden">
              {user?.avatarUrl ? (
                <img src={user.avatarUrl} alt={user.name || 'Avatar'} className="portal-avatar-img" />
              ) : (
                (user?.name || 'A').charAt(0).toUpperCase()
              )}
            </div>
            <div className="overflow-hidden">
              <div className="fw-semibold text-truncate" style={{ fontSize: '0.86rem' }}>{user?.name || 'Admin'}</div>
              <div className="text-muted text-truncate" style={{ fontSize: '0.74rem' }}>{user?.email}</div>
            </div>
          </div>
          <button className="btn btn-outline-light btn-sm w-100 mt-2" onClick={handleLogout}>
            <i className="bi bi-box-arrow-right me-1"></i>Log out
          </button>
        </div>
      </aside>

      <div className="portal-main">
        <header className="portal-topbar">
          <div className="d-flex align-items-center gap-2">
            <span className="badge bg-dark">Administrator</span>
            <span className="text-muted small">Signed in as {user?.email}</span>
          </div>
          <Link to="/" className="small text-decoration-none text-muted">
            <i className="bi bi-globe me-1"></i>Public website
          </Link>
        </header>
        <main className="portal-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
