import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, token, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Close mobile menu whenever route changes
  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  const close = () => setOpen(false);

  const handleLogout = () => {
    close();
    logout();
    navigate('/login', { replace: true });
  };

  const portalLink = user?.role === 'admin' ? '/admin' : '/student';

  return (
    <nav className="navbar navbar-expand-lg navbar-dark dwa-navbar sticky-top">
      <div className="container">
        <Link className="navbar-brand dwa-brand" to="/" onClick={close}>
          <span className="dwa-brand-mark">WFEA</span>
          <span className="dwa-brand-text">
            Wealth Financial Empowerment Academy
            <small>Earn Abroad. Build Wealth. Return Empowered.</small>
          </span>
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          aria-controls="dwaNavbar"
          aria-expanded={open}
          aria-label="Toggle navigation"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className={`collapse navbar-collapse ${open ? 'show' : ''}`} id="dwaNavbar">
          <ul className="navbar-nav ms-auto align-items-lg-center">
            <li className="nav-item">
              <NavLink end className="nav-link" to="/" onClick={close}>Home</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/about" onClick={close}>About Us</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/courses" onClick={close}>Courses & Programs</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/membership" onClick={close}>Membership</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/contact" onClick={close}>Contact</NavLink>
            </li>

            {token ? (
              <>
                <li className="nav-item ms-lg-2">
                  <NavLink className="nav-link" to={portalLink} onClick={close}>
                    <i className="bi bi-speedometer2 me-1"></i>My Portal
                  </NavLink>
                </li>
                <li className="nav-item ms-lg-2 mt-2 mt-lg-0">
                  <button className="btn btn-dwa-outline btn-sm px-3 py-2 w-100 w-lg-auto" onClick={handleLogout}>
                    <i className="bi bi-box-arrow-right me-1"></i>Log out
                  </button>
                </li>
              </>
            ) : (
              <>
                <li className="nav-item ms-lg-2">
                  <NavLink className="nav-link" to="/login" onClick={close}>Login</NavLink>
                </li>
                <li className="nav-item ms-lg-2 mt-2 mt-lg-0">
                  <Link to="/register" className="btn btn-dwa-gold btn-sm px-3 py-2 w-100 w-lg-auto" onClick={close}>
                    Join the Academy
                  </Link>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
