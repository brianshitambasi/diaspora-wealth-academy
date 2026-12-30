import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Footer = () => {
  const { token, user } = useAuth();
  const portalPath = user?.role === 'admin' ? '/admin' : '/student';

  return (
    <footer className="dwa-footer">
      <div className="container">
        <div className="row g-4">
          <div className="col-lg-4">
            <div className="dwa-brand mb-3">
              <span className="dwa-brand-mark">WFEA</span>
              <span>
                Wealth Financial Empowerment Academy
                <small>Earn Abroad. Build Wealth. Return Empowered.</small>
              </span>
            </div>
            <p style={{ fontSize: '0.9rem', lineHeight: 1.7, maxWidth: 340 }}>
              A financial education institution equipping migrant workers and
              their families with practical wealth-building knowledge.
            </p>
            <p className="mb-0" style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)' }}>
              Founded by Paul Baraza. Not a recruitment, travel, or investment company.
            </p>
          </div>

          <div className="col-6 col-lg-2">
            <h6>Academy</h6>
            <ul className="list-unstyled">
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/courses">Courses & Programs</Link></li>
              <li><Link to="/membership">Membership & Pricing</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
            </ul>
          </div>

          <div className="col-6 col-lg-3">
            <h6>Student Access</h6>
            <ul className="list-unstyled">
              {token ? (
                <li><Link to={portalPath}>My Portal</Link></li>
              ) : (
                <>
                  <li><Link to="/login">Student Login</Link></li>
                  <li><Link to="/register">Student Registration</Link></li>
                </>
              )}
              <li><Link to="/membership">Register for Training</Link></li>
            </ul>
          </div>

          <div className="col-lg-3">
            <h6>Flagship Focus</h6>
            <p style={{ fontSize: '0.88rem', lineHeight: 1.6 }}>
              Diaspora Financial Readiness Programme — live training, recorded lessons,
              worksheets, banking education, community and certificates.
            </p>
          </div>
        </div>

        <div className="footer-bottom d-flex flex-column flex-md-row justify-content-between gap-2">
          <span>© {new Date().getFullYear()} Wealth Financial Empowerment Academy. All rights reserved.</span>
          <span>Financial Education • Personal Development • Entrepreneurship</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
