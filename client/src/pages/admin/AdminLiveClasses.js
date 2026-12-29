import React, { useEffect, useState } from 'react';
import api from '../../services/api';

const emptyForm = {
  title: '', description: '', course: '', scheduledAt: '',
  durationMinutes: 60, meetingUrl: '', recordingUrl: '', isPublished: true
};

const AdminLiveClasses = () => {
  const [items, setItems] = useState([]);
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const [lRes, cRes] = await Promise.all([
        api.get('/admin/live-classes'),
        api.get('/admin/courses')
      ]);
      setItems(lRes.data?.liveClasses || []);
      setCourses(cRes.data?.courses || []);
    } catch (e) {
      setError(e.response?.data?.message || 'Could not load');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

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
        description: form.description,
        scheduledAt: new Date(form.scheduledAt).toISOString(),
        durationMinutes: Number(form.durationMinutes) || 60,
        meetingUrl: form.meetingUrl,
        recordingUrl: form.recordingUrl,
        isPublished: !!form.isPublished
      };
      if (form.course) payload.course = form.course;

      if (editingId) await api.put(`/admin/live-classes/${editingId}`, payload);
      else await api.post('/admin/live-classes', payload);

      setForm(emptyForm);
      setEditingId('');
      await load();
    } catch (err) {
      const data = err.response?.data;
      setError(data?.errors?.map((x) => x.message).join('; ') || data?.message || 'Save failed');
    }
  };

  const edit = (lc) => {
    setEditingId(lc._id);
    setForm({
      title: lc.title,
      description: lc.description || '',
      course: lc.course?._id || '',
      scheduledAt: new Date(lc.scheduledAt).toISOString().slice(0, 16),
      durationMinutes: lc.durationMinutes || 60,
      meetingUrl: lc.meetingUrl || '',
      recordingUrl: lc.recordingUrl || '',
      isPublished: !!lc.isPublished
    });
  };

  const del = async (lc) => {
    if (!window.confirm(`Delete "${lc.title}"?`)) return;
    try {
      await api.delete(`/admin/live-classes/${lc._id}`);
      await load();
    } catch (e) {
      alert(e.response?.data?.message || 'Could not delete');
    }
  };

  return (
    <>
      <h2 className="portal-title mb-3">Live Classes</h2>
      {error && <div className="alert alert-danger py-2 small">{error}</div>}

      <div className="portal-card mb-3">
        <h5 className="mb-3">{editingId ? 'Edit Live Class' : 'Schedule Live Class'}</h5>
        <form onSubmit={submit}>
          <div className="row g-3">
            <div className="col-md-8">
              <label className="form-label">Title *</label>
              <input name="title" className="form-control" value={form.title} onChange={handleChange} required />
            </div>
            <div className="col-md-4">
              <label className="form-label">Course (optional)</label>
              <select name="course" className="form-select" value={form.course} onChange={handleChange}>
                <option value="">All courses / Open to all</option>
                {courses.map((c) => <option key={c._id} value={c._id}>{c.code} — {c.title}</option>)}
              </select>
            </div>
            <div className="col-12">
              <label className="form-label">Description</label>
              <input name="description" className="form-control" value={form.description} onChange={handleChange} />
            </div>
            <div className="col-md-4">
              <label className="form-label">Scheduled date & time *</label>
              <input type="datetime-local" name="scheduledAt" className="form-control" value={form.scheduledAt} onChange={handleChange} required />
            </div>
            <div className="col-md-2">
              <label className="form-label">Duration (min)</label>
              <input type="number" name="durationMinutes" className="form-control" value={form.durationMinutes} onChange={handleChange} min="1" />
            </div>
            <div className="col-md-6">
              <label className="form-label">Meeting URL</label>
              <input name="meetingUrl" className="form-control" value={form.meetingUrl} onChange={handleChange} placeholder="https://zoom.us/..." />
            </div>
            <div className="col-md-6">
              <label className="form-label">Recording URL (after session)</label>
              <input name="recordingUrl" className="form-control" value={form.recordingUrl} onChange={handleChange} />
            </div>
            <div className="col-md-4 d-flex align-items-end">
              <div className="form-check">
                <input type="checkbox" className="form-check-input" id="lc-pub" name="isPublished" checked={form.isPublished} onChange={handleChange} />
                <label htmlFor="lc-pub" className="form-check-label">Published</label>
              </div>
            </div>
            <div className="col-12">
              <button className="btn btn-dwa-gold me-2">{editingId ? 'Save Changes' : 'Schedule'}</button>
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
          <div className="text-muted text-center py-4">No live classes yet.</div>
        ) : (
          items.map((lc) => (
            <div key={lc._id} className="d-flex justify-content-between align-items-start border-bottom pb-2 mb-2">
              <div>
                <div className="fw-bold">{lc.title}</div>
                <div className="text-muted small">
                  {new Date(lc.scheduledAt).toLocaleString()} • {lc.durationMinutes}min
                  {lc.course && ` • ${lc.course.code}`}
                </div>
              </div>
              <div>
                <span className={`badge ${lc.isPublished ? 'bg-success' : 'bg-secondary'} me-2`}>
                  {lc.isPublished ? 'Published' : 'Draft'}
                </span>
                <button className="btn btn-sm btn-outline-primary me-1" onClick={() => edit(lc)}>Edit</button>
                <button className="btn btn-sm btn-outline-danger" onClick={() => del(lc)}>Delete</button>
              </div>
            </div>
          ))
        )}
      </div>
    </>
  );
};

export default AdminLiveClasses;
