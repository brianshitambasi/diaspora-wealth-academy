import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV = [
  { to: '/student', end: true, icon: 'bi-speedometer2', label: 'Dashboard' },
  { to: '/student/courses', icon: 'bi-journal-bookmark', label: 'My Courses' },
  { to: '/student/progress', icon: 'bi-graph-up-arrow', label: 'Progress' },
  { to: '/student/live-classes', icon: 'bi-camera-video', label: 'Live Classes' },
  { to: '/student/announcements', icon: 'bi-megaphone', label: 'Announcements' },
  { to: '/student/certificates', icon: 'bi-award', label: 'Certificates' },
  { to: '/student/checkout', icon: 'bi-credit-card', label: 'Fees & Checkout' },
  { to: '/student/profile', icon: 'bi-person-circle', label: 'Profile' }
];

const StudentLayout = () => {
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
      <div className="portal-mobile-bar">
        <Link to="/student" className="portal-mobile-brand">
          <span className="dwa-brand-mark">WFEA</span>
          <span className="portal-mobile-brand-text">
            <strong>Student Portal</strong>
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

      <div
        className={`portal-drawer-backdrop ${drawerOpen ? 'show' : ''}`}
        onClick={() => setDrawerOpen(false)}
      />

      <aside className={`portal-sidebar ${drawerOpen ? 'open' : ''}`}>
        <div className="portal-brand">
          <Link to="/" className="dwa-brand">
            <span className="dwa-brand-mark">WFEA</span>
            <span>
              Student Portal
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
              className={({ isActive }) =>
                `portal-nav-link ${isActive ? 'active' : ''}`
              }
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
                (user?.name || 'S').charAt(0).toUpperCase()
              )}
            </div>
            <div className="overflow-hidden">
              <div className="fw-semibold text-truncate" style={{ fontSize: '0.86rem' }}>
                {user?.name || 'Student'}
              </div>
              <div className="text-muted text-truncate" style={{ fontSize: '0.74rem' }}>
                {user?.email}
              </div>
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
            <span className="badge bg-warning text-dark">Student</span>
            <span className="text-muted small">Welcome back, {user?.name?.split(' ')[0] || 'Student'}</span>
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

export default StudentLayout;
