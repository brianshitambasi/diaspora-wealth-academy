import React, { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { safeNextPath } from '../utils/authNav';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, token, user } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const queryNext = safeNextPath(new URLSearchParams(location.search).get('next'));
  const stateFrom = location.state?.from
    ? `${location.state.from.pathname}${location.state.from.search || ''}`
    : '';
  const nextTarget = queryNext || safeNextPath(stateFrom);

  const resolveDest = (role) => {
    if (role === 'admin') {
      return nextTarget && nextTarget.startsWith('/admin') ? nextTarget : '/admin';
    }
    return nextTarget && !nextTarget.startsWith('/admin') ? nextTarget : '/student';
  };

  if (token && user) {
    return <Navigate to={resolveDest(user.role)} replace />;
  }

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/login', form);
      login(res.data);
      const role = res.data?.user?.role;
      navigate(resolveDest(role), { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const registerHref = nextTarget ? `/register?next=${encodeURIComponent(nextTarget)}` : '/register';

  return (
    <div className="auth-wrap">
      <div className="container">
        <div className="auth-card">
          <div className="text-center mb-3">
            <span className="dwa-brand-mark mx-auto mb-2">WFEA</span>
            <h2 className="mb-1">Welcome back</h2>
            <p className="text-muted small mb-0">Log in to your Wealth Financial Empowerment Academy account</p>
          </div>

          {error && <div className="alert alert-danger py-2 small">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">Email address</label>
              <input
                type="email" name="email" className="form-control" required
                value={form.email} onChange={handleChange} placeholder="you@example.com"
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Password</label>
              <input
                type="password" name="password" className="form-control" required
                value={form.password} onChange={handleChange} placeholder="Your password"
              />
            </div>
            <button type="submit" className="btn btn-dwa-gold w-100 py-2" disabled={loading}>
              {loading ? 'Logging in…' : 'Log In'}
            </button>
          </form>

          <div className="text-center mt-3 small">
            Don't have an account? <Link to={registerHref} className="fw-bold">Create one</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
