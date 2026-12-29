import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const Profile = () => {
  const { user, login, token } = useAuth();
  const [form, setForm] = useState({
    name: '', phone: '', country: '', city: '', whatsappNumber: '', bio: '', avatarUrl: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    api.get('/student/profile')
      .then((res) => {
        const u = res.data?.user || {};
        if (mounted) {
          setForm({
            name: u.name || '',
            phone: u.phone || '',
            country: u.country || '',
            city: u.city || '',
            whatsappNumber: u.whatsappNumber || '',
            bio: u.bio || '',
            avatarUrl: u.avatarUrl || ''
          });
        }
      })
      .catch(() => {
        if (mounted && user) {
          setForm({
            name: user.name || '',
            phone: user.phone || '',
            country: user.country || '',
            city: user.city || '',
            whatsappNumber: user.whatsappNumber || '',
            bio: user.bio || '',
            avatarUrl: user.avatarUrl || ''
          });
        }
      })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [user]);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');
    try {
      const res = await api.put('/student/profile', form);
      setMessage('Profile updated successfully.');
      if (res.data?.user) {
        login({ token, user: res.data.user });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-muted py-5 text-center">Loading profile…</div>;

  return (
    <>
      <h2 className="portal-title mb-3">My Profile</h2>
      <div className="row g-4">
        <div className="col-lg-8">
          <div className="portal-card">
            {message && <div className="alert alert-success py-2 small">{message}</div>}
            {error && <div className="alert alert-danger py-2 small">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">Full name</label>
                  <input name="name" className="form-control" value={form.name} onChange={handleChange} required />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Phone</label>
                  <input name="phone" className="form-control" value={form.phone} onChange={handleChange} required />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Country</label>
                  <input name="country" className="form-control" value={form.country} onChange={handleChange} />
                </div>
                <div className="col-md-6">
                  <label className="form-label">City</label>
                  <input name="city" className="form-control" value={form.city} onChange={handleChange} />
                </div>
                <div className="col-md-6">
                  <label className="form-label">WhatsApp number</label>
                  <input name="whatsappNumber" className="form-control" value={form.whatsappNumber} onChange={handleChange} />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Avatar URL (optional)</label>
                  <input name="avatarUrl" className="form-control" value={form.avatarUrl} onChange={handleChange} />
                </div>
                <div className="col-12">
                  <label className="form-label">Short bio</label>
                  <textarea name="bio" rows="3" className="form-control" value={form.bio} onChange={handleChange}></textarea>
                </div>
                <div className="col-12">
                  <button className="btn btn-dwa-gold" disabled={saving}>
                    {saving ? 'Saving…' : 'Save Changes'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
        <div className="col-lg-4">
          <div className="portal-card text-center">
            <div className="portal-avatar mx-auto mb-3" style={{ width: 72, height: 72, fontSize: '1.8rem' }}>
              {(form.name || 'S').charAt(0).toUpperCase()}
            </div>
            <h5 className="mb-1">{form.name || 'Student'}</h5>
            <div className="text-muted small mb-2">{user?.email}</div>
            <span className="badge bg-warning text-dark">Student Account</span>
          </div>
        </div>
      </div>
    </>
  );
};

export default Profile;
