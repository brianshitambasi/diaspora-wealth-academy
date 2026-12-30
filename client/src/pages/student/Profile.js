import React, { useEffect, useRef, useState } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const Profile = () => {
  const { user, login, token } = useAuth();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    name: '', phone: '', country: '', city: '', whatsappNumber: '', bio: '', avatarUrl: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState('');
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

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file (JPG, PNG, WEBP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image is too large. Maximum size is 5MB.');
      return;
    }
    setError('');
    setMessage('');
    const localUrl = URL.createObjectURL(file);
    setPreview(localUrl);

    const formData = new FormData();
    formData.append('avatar', file);

    setUploading(true);
    try {
      const res = await api.post('/student/profile/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      const newAvatar = res.data?.avatarUrl || '';
      setForm((f) => ({ ...f, avatarUrl: newAvatar }));
      setMessage('Profile photo uploaded successfully.');
      if (res.data?.user) {
        login({ token, user: res.data.user });
      }
    } catch (err) {
      setPreview('');
      setError(
        err.response?.data?.message ||
          'Could not upload photo. Make sure Cloudinary is configured on the server.'
      );
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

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

  const shownAvatar = preview || form.avatarUrl || user?.avatarUrl || '';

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
                  <label className="form-label">Avatar URL (optional fallback)</label>
                  <input name="avatarUrl" className="form-control" value={form.avatarUrl} onChange={handleChange} placeholder="Upload a photo on the right instead" />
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
            <div className="profile-avatar-wrap mx-auto mb-3">
              {shownAvatar ? (
                <img src={shownAvatar} alt={form.name || 'Profile'} className="profile-avatar-img" />
              ) : (
                <div className="portal-avatar" style={{ width: 96, height: 96, fontSize: '2.2rem' }}>
                  {(form.name || 'S').charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            <h5 className="mb-1">{form.name || 'Student'}</h5>
            <div className="text-muted small mb-2">{user?.email}</div>
            <span className={`badge ${user?.role === "admin" ? "bg-dark" : "bg-warning text-dark"} mb-3`}>{user?.role === "admin" ? "Administrator" : "Student Account"}</span>

            <div className="d-grid gap-2">
              <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} style={{ display: 'none' }} />
              <button type="button" className="btn btn-dwa-navy btn-sm" onClick={() => fileInputRef.current && fileInputRef.current.click()} disabled={uploading}>
                <i className="bi bi-camera me-1"></i>
                {uploading ? 'Uploading photo…' : 'Upload / Change Photo'}
              </button>
              <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                JPG, PNG or WEBP • max 5MB. Stored securely on Cloudinary.
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Profile;
