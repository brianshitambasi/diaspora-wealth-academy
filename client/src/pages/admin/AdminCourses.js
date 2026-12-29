import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

const emptyForm = {
  title: '', code: '', shortDescription: '', description: '',
  duration: '4 weeks', price: '', level: 'Beginner',
  isFlagship: false, isPublished: false, order: 0
};

const AdminCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/admin/courses');
      setCourses(res.data?.courses || []);
    } catch (e) {
      setError(e.response?.data?.message || 'Could not load courses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api.post('/admin/courses', {
        ...form,
        price: Number(form.price),
        order: Number(form.order) || 0
      });
      setForm(emptyForm);
      setShowForm(false);
      await load();
    } catch (err) {
      const data = err.response?.data;
      const msg = data?.errors?.length
        ? data.errors.map((x) => x.message).join('; ')
        : data?.message || 'Could not create course';
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (c) => {
    setBusyId(c._id);
    try {
      await api.patch(`/admin/courses/${c._id}/publish`);
      await load();
    } catch (e) {
      alert(e.response?.data?.message || 'Could not toggle publish');
    } finally {
      setBusyId('');
    }
  };

  const deleteCourse = async (c) => {
    if (!window.confirm(`Delete "${c.title}"? Modules and lessons will be removed.`)) return;
    setBusyId(c._id);
    try {
      await api.delete(`/admin/courses/${c._id}`);
      await load();
    } catch (e) {
      const msg = e.response?.data?.message || 'Could not delete';
      if (msg.includes('enrollment')) {
        if (window.confirm(`${msg}\n\nDelete anyway? Enrollments will be removed.`)) {
          try {
            await api.delete(`/admin/courses/${c._id}?force=true`);
            await load();
          } catch (e2) {
            alert(e2.response?.data?.message || 'Could not delete');
          }
        }
      } else {
        alert(msg);
      }
    } finally {
      setBusyId('');
    }
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
        <h2 className="portal-title mb-0">Courses</h2>
        <button className="btn btn-dwa-gold btn-sm" onClick={() => setShowForm((v) => !v)}>
          <i className="bi bi-plus-circle me-1"></i>{showForm ? 'Close Form' : 'New Course'}
        </button>
      </div>

      {error && <div className="alert alert-danger py-2 small">{error}</div>}

      {showForm && (
        <div className="portal-card mb-3">
          <h5 className="mb-3">Create New Course</h5>
          <form onSubmit={handleCreate}>
            <div className="row g-3">
              <div className="col-md-8">
                <label className="form-label">Title *</label>
                <input name="title" className="form-control" value={form.title} onChange={handleChange} required />
              </div>
              <div className="col-md-4">
                <label className="form-label">Code * (e.g. DWA-C8)</label>
                <input name="code" className="form-control" value={form.code} onChange={handleChange} required />
              </div>
              <div className="col-12">
                <label className="form-label">Short description * (max 300 chars)</label>
                <input name="shortDescription" className="form-control" maxLength={300} value={form.shortDescription} onChange={handleChange} required />
              </div>
              <div className="col-12">
                <label className="form-label">Full description *</label>
                <textarea name="description" rows="3" className="form-control" value={form.description} onChange={handleChange} required></textarea>
              </div>
              <div className="col-md-4">
                <label className="form-label">Duration *</label>
                <input name="duration" className="form-control" value={form.duration} onChange={handleChange} required />
              </div>
              <div className="col-md-4">
                <label className="form-label">Price (KES) *</label>
                <input type="number" name="price" className="form-control" value={form.price} onChange={handleChange} required min="0" />
              </div>
              <div className="col-md-4">
                <label className="form-label">Level</label>
                <select name="level" className="form-select" value={form.level} onChange={handleChange}>
                  <option>Beginner</option>
                  <option>Intermediate</option>
                  <option>Advanced</option>
                </select>
              </div>
              <div className="col-md-3">
                <label className="form-label">Order</label>
                <input type="number" name="order" className="form-control" value={form.order} onChange={handleChange} />
              </div>
              <div className="col-md-3 d-flex align-items-end">
                <div className="form-check">
                  <input type="checkbox" className="form-check-input" id="isFlagship" name="isFlagship" checked={form.isFlagship} onChange={handleChange} />
                  <label className="form-check-label" htmlFor="isFlagship">Flagship</label>
                </div>
              </div>
              <div className="col-md-3 d-flex align-items-end">
                <div className="form-check">
                  <input type="checkbox" className="form-check-input" id="isPublished" name="isPublished" checked={form.isPublished} onChange={handleChange} />
                  <label className="form-check-label" htmlFor="isPublished">Published</label>
                </div>
              </div>
              <div className="col-12">
                <button className="btn btn-dwa-gold" disabled={saving}>{saving ? 'Creating…' : 'Create Course'}</button>
              </div>
            </div>
          </form>
        </div>
      )}

      <div className="portal-card">
        {loading ? (
          <div className="text-muted text-center py-4">Loading…</div>
        ) : (
          <div className="table-responsive">
            <table className="table table-sm align-middle mb-0">
              <thead>
                <tr className="small text-muted">
                  <th>Code</th><th>Title</th><th>Price</th><th>Level</th>
                  <th>Modules / Lessons</th><th>State</th><th></th>
                </tr>
              </thead>
              <tbody>
                {courses.map((c) => (
                  <tr key={c._id} className="small">
                    <td><span className="course-code-badge">{c.code}</span></td>
                    <td>{c.title}</td>
                    <td>{c.currency || 'KES'} {Number(c.price).toLocaleString()}</td>
                    <td>{c.level}</td>
                    <td>{c.moduleCount ?? 0} / {c.lessonCount ?? 0}</td>
                    <td>
                      <span className={`badge ${c.isPublished ? 'bg-success' : 'bg-secondary'}`}>
                        {c.isPublished ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td className="text-end">
                      <Link to={`/admin/courses/${c._id}`} className="btn btn-sm btn-outline-primary me-1">Edit</Link>
                      <button className="btn btn-sm btn-outline-warning me-1" onClick={() => togglePublish(c)} disabled={busyId === c._id}>
                        {c.isPublished ? 'Unpublish' : 'Publish'}
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => deleteCourse(c)} disabled={busyId === c._id}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
};

export default AdminCourses;
