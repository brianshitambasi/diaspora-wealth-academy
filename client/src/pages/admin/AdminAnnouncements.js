import React, { useEffect, useState } from 'react';
import api from '../../services/api';

const emptyForm = { title: '', content: '', audience: 'students', course: '', isPinned: false };

const AdminAnnouncements = () => {
  const [items, setItems] = useState([]);
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const [aRes, cRes] = await Promise.all([
        api.get('/admin/announcements'),
        api.get('/admin/courses')
      ]);
      setItems(aRes.data?.announcements || []);
      setCourses(cRes.data?.courses || []);
    } catch (e) {
      setError(e.response?.data?.message || 'Could not load');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const flash = (m) => { setNotice(m); setTimeout(() => setNotice(''), 3000); };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        title: form.title,
        content: form.content,
        audience: form.audience,
        isPinned: form.isPinned
      };
      if (form.audience === 'course' && form.course) payload.course = form.course;

      if (editingId) {
        await api.put(`/admin/announcements/${editingId}`, payload);
        flash('Announcement updated.');
      } else {
        await api.post('/admin/announcements', payload);
        flash('Announcement created.');
      }
      setForm(emptyForm);
      setEditingId('');
      await load();
    } catch (err) {
      const data = err.response?.data;
      setError(data?.errors?.map((x) => x.message).join('; ') || data?.message || 'Save failed');
    }
  };

  const edit = (a) => {
    setEditingId(a._id);
    setForm({
      title: a.title,
      content: a.content,
      audience: a.audience || 'students',
      course: a.course?._id || '',
      isPinned: !!a.isPinned
    });
  };

  const del = async (a) => {
    if (!window.confirm(`Delete "${a.title}"?`)) return;
    try {
      await api.delete(`/admin/announcements/${a._id}`);
      await load();
      flash('Deleted.');
    } catch (e) {
      alert(e.response?.data?.message || 'Could not delete');
    }
  };

  const broadcast = async (a) => {
    if (!window.confirm(`Broadcast "${a.title}" to all matching students via email?`)) return;
    try {
      const res = await api.post(`/admin/announcements/${a._id}/broadcast`);
      flash(`Broadcast queued for ${res.data?.recipientCount ?? 0} recipient(s).`);
    } catch (e) {
      alert(e.response?.data?.message || 'Broadcast failed');
    }
  };

  return (
    <>
      <h2 className="portal-title mb-3">Announcements</h2>
      {notice && <div className="alert alert-success py-2 small">{notice}</div>}
      {error && <div className="alert alert-danger py-2 small">{error}</div>}

      <div className="portal-card mb-3">
        <h5 className="mb-3">{editingId ? 'Edit Announcement' : 'New Announcement'}</h5>
        <form onSubmit={submit}>
          <div className="row g-3">
            <div className="col-md-8">
              <label className="form-label">Title *</label>
              <input name="title" className="form-control" value={form.title} onChange={handleChange} required />
            </div>
            <div className="col-md-4">
              <label className="form-label">Audience</label>
              <select name="audience" className="form-select" value={form.audience} onChange={handleChange}>
                <option value="all">All (everyone)</option>
                <option value="students">Students</option>
                <option value="course">Specific course</option>
              </select>
            </div>
            {form.audience === 'course' && (
              <div className="col-md-6">
                <label className="form-label">Course</label>
                <select name="course" className="form-select" value={form.course} onChange={handleChange} required>
                  <option value="">— Choose course —</option>
                  {courses.map((c) => <option key={c._id} value={c._id}>{c.code} — {c.title}</option>)}
                </select>
              </div>
            )}
            <div className="col-12">
              <label className="form-label">Content *</label>
              <textarea name="content" rows="4" className="form-control" value={form.content} onChange={handleChange} required></textarea>
            </div>
            <div className="col-md-4 d-flex align-items-end">
              <div className="form-check">
                <input type="checkbox" className="form-check-input" id="pin" name="isPinned" checked={form.isPinned} onChange={handleChange} />
                <label htmlFor="pin" className="form-check-label">Pin this announcement</label>
              </div>
            </div>
            <div className="col-12">
              <button className="btn btn-dwa-gold me-2" type="submit">{editingId ? 'Save Changes' : 'Create'}</button>
              {editingId && (
                <button type="button" className="btn btn-outline-secondary" onClick={() => { setEditingId(''); setForm(emptyForm); }}>
                  Cancel
                </button>
              )}
            </div>
          </div>
        </form>
      </div>

      <div className="portal-card">
        {loading ? (
          <div className="text-muted text-center py-4">Loading…</div>
        ) : items.length === 0 ? (
          <div className="text-muted text-center py-4">No announcements yet.</div>
        ) : (
          items.map((a) => (
            <div key={a._id} className="border-bottom pb-3 mb-3">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <div className="fw-bold">
                    {a.isPinned && <i className="bi bi-pin-angle-fill text-warning me-1"></i>}
                    {a.title}
                  </div>
                  <div className="text-muted small">
                    Audience: <strong>{a.audience}</strong>
                    {a.course && ` (${a.course.code})`}
                    • Published {new Date(a.publishedAt || a.createdAt).toLocaleDateString()}
                  </div>
                </div>
                <div>
                  <button className="btn btn-sm btn-outline-primary me-1" onClick={() => edit(a)}>Edit</button>
                  <button className="btn btn-sm btn-outline-success me-1" onClick={() => broadcast(a)}>Broadcast</button>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => del(a)}>Delete</button>
                </div>
              </div>
              <p className="mt-2 mb-0 small" style={{ whiteSpace: 'pre-wrap' }}>{a.content}</p>
            </div>
          ))
        )}
      </div>
    </>
  );
};

export default AdminAnnouncements;
