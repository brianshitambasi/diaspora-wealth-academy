import React, { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { safeNextPath } from '../utils/authNav';

const Register = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, token, user } = useAuth();
  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: '', country: '', city: '', whatsappNumber: ''
  });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const nextTarget = safeNextPath(new URLSearchParams(location.search).get('next'));

  // Already logged in → never ask to create account twice
  if (token && user) {
    const fallback = user.role === 'admin' ? '/admin' : '/student';
    return <Navigate to={nextTarget || fallback} replace />;
  }

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    setLoading(true);
    try {
      const res = await api.post('/auth/register', form);
      login(res.data);
      navigate(nextTarget || '/student', { replace: true });
    } catch (err) {
      const data = err.response?.data;
      if (data?.errors?.length) {
        const map = {};
        data.errors.forEach((x) => { map[x.field] = x.message; });
        setFieldErrors(map);
      }
      setError(data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const loginHref = nextTarget ? `/login?next=${encodeURIComponent(nextTarget)}` : '/login';

  return (
    <div className="auth-wrap">
      <div className="container">
        <div className="auth-card" style={{ maxWidth: 600 }}>
          <div className="text-center mb-3">
            <span className="dwa-brand-mark mx-auto mb-2">WFEA</span>
            <h2 className="mb-1">Join the Academy</h2>
            <p className="text-muted small mb-0">Create your student account to start learning</p>
          </div>

          {error && <div className="alert alert-danger py-2 small">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label">Full name *</label>
                <input
                  type="text" name="name" className="form-control" required
                  value={form.name} onChange={handleChange}
                />
                {fieldErrors.name && <div className="text-danger small mt-1">{fieldErrors.name}</div>}
              </div>
              <div className="col-md-6">
                <label className="form-label">Email *</label>
                <input
                  type="email" name="email" className="form-control" required
                  value={form.email} onChange={handleChange}
                />
                {fieldErrors.email && <div className="text-danger small mt-1">{fieldErrors.email}</div>}
              </div>
              <div className="col-md-6">
                <label className="form-label">Phone number *</label>
                <input
                  type="text" name="phone" className="form-control" required
                  placeholder="+2547..." value={form.phone} onChange={handleChange}
                />
                {fieldErrors.phone && <div className="text-danger small mt-1">{fieldErrors.phone}</div>}
              </div>
              <div className="col-md-6">
                <label className="form-label">Password *</label>
                <input
                  type="password" name="password" className="form-control" required
                  value={form.password} onChange={handleChange}
                />
                {fieldErrors.password && <div className="text-danger small mt-1">{fieldErrors.password}</div>}
                <div className="form-text">Min 8 chars, include a letter and a number</div>
              </div>
              <div className="col-md-6">
                <label className="form-label">Country</label>
                <input
                  type="text" name="country" className="form-control"
                  placeholder="e.g. Saudi Arabia" value={form.country} onChange={handleChange}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">City</label>
                <input
                  type="text" name="city" className="form-control"
                  value={form.city} onChange={handleChange}
                />
              </div>
              <div className="col-12">
                <label className="form-label">WhatsApp number (optional)</label>
                <input
                  type="text" name="whatsappNumber" className="form-control"
                  value={form.whatsappNumber} onChange={handleChange}
                />
              </div>
              <div className="col-12">
                <button type="submit" className="btn btn-dwa-gold w-100 py-2" disabled={loading}>
                  {loading ? 'Creating account…' : 'Create Student Account'}
                </button>
              </div>
            </div>
          </form>

          <div className="text-center mt-3 small">
            Already have an account? <Link to={loginHref} className="fw-bold">Log in</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
