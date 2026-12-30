import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../../services/api';

const emptyModule = { title: '', description: '', order: 0 };
const emptyLesson = { title: '', description: '', type: 'video', durationMinutes: 0, order: 1, videoUrl: '', resourceUrl: '', content: '', isPreview: false };

const AdminCourseEditor = () => {
  const { id } = useParams();

  const [course, setCourse] = useState(null);
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  const [newModule, setNewModule] = useState(emptyModule);
  const [lessonDrafts, setLessonDrafts] = useState({}); // moduleId -> draft

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/admin/courses/${id}`);
      setCourse(res.data.course);
      setModules(res.data.modules || []);
    } catch (e) {
      setError(e.response?.data?.message || 'Could not load course');
    } finally {
      setLoading(false);
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, [id]);

  const flash = (msg) => { setNotice(msg); setTimeout(() => setNotice(''), 3000); };

  const handleCourseField = (e) => {
    const { name, value, type, checked } = e.target;
    setCourse((c) => ({ ...c, [name]: type === 'checkbox' ? checked : value }));
  };

  const saveCourse = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        title: course.title,
        code: course.code,
        shortDescription: course.shortDescription,
        description: course.description,
        duration: course.duration,
        price: Number(course.price),
        level: course.level,
        isFlagship: !!course.isFlagship,
        isPublished: !!course.isPublished,
        order: Number(course.order) || 0,
        learningObjectives: course.learningObjectives || [],
        offerPrice: Number(course.offerPrice) || 0,
        offerLabel: course.offerLabel || '',
        isOfferActive: !!course.isOfferActive
      };
      await api.put(`/admin/courses/${id}`, payload);
      flash('Course updated.');
      await load();
    } catch (err) {
      const data = err.response?.data;
      setError(data?.errors?.map((x) => x.message).join('; ') || data?.message || 'Could not update');
    } finally {
      setSaving(false);
    }
  };

  const addModule = async (e) => {
    e.preventDefault();
    if (!newModule.title.trim()) return;
    try {
      await api.post(`/admin/courses/${id}/modules`, {
        title: newModule.title.trim(),
        description: newModule.description,
        order: Number(newModule.order) || 0
      });
      setNewModule(emptyModule);
      flash('Module added.');
      await load();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not add module');
    }
  };

  const deleteModule = async (m) => {
    if (!window.confirm(`Delete module "${m.title}" and its lessons?`)) return;
    try {
      await api.delete(`/admin/modules/${m._id}`);
      await load();
      flash('Module deleted.');
    } catch (err) {
      alert(err.response?.data?.message || 'Could not delete module');
    }
  };

  const toggleModulePublish = async (m) => {
    try {
      await api.patch(`/admin/modules/${m._id}/publish`);
      await load();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not toggle module publish');
    }
  };

  const getLessonDraft = (moduleId) => lessonDrafts[moduleId] || emptyLesson;
  const setLessonDraftField = (moduleId, field, value) => {
    setLessonDrafts((d) => ({
      ...d,
      [moduleId]: { ...(d[moduleId] || emptyLesson), [field]: value }
    }));
  };

  const addLesson = async (moduleId) => {
    const draft = getLessonDraft(moduleId);
    if (!draft.title.trim()) return;
    try {
      await api.post(`/admin/modules/${moduleId}/lessons`, {
        title: draft.title.trim(),
        description: draft.description,
        type: draft.type,
        durationMinutes: Number(draft.durationMinutes) || 0,
        order: Number(draft.order) || 1,
        videoUrl: draft.videoUrl,
        resourceUrl: draft.resourceUrl,
        content: draft.content,
        isPreview: !!draft.isPreview
      });
      setLessonDrafts((d) => ({ ...d, [moduleId]: emptyLesson }));
      flash('Lesson added.');
      await load();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not add lesson');
    }
  };

  const deleteLesson = async (l) => {
    if (!window.confirm(`Delete lesson "${l.title}"?`)) return;
    try {
      await api.delete(`/admin/lessons/${l._id}`);
      await load();
      flash('Lesson deleted.');
    } catch (err) {
      alert(err.response?.data?.message || 'Could not delete lesson');
    }
  };

  const toggleLessonPublish = async (l) => {
    try {
      await api.patch(`/admin/lessons/${l._id}/publish`);
      await load();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not toggle lesson publish');
    }
  };

  if (loading) return <div className="text-muted py-5 text-center">Loading course…</div>;
  if (error && !course) return <div className="alert alert-danger">{error}</div>;
  if (!course) return null;

  return (
    <>
      <div className="mb-3">
        <Link to="/admin/courses" className="small text-decoration-none">
          <i className="bi bi-arrow-left me-1"></i>Back to Courses
        </Link>
      </div>

      <h2 className="portal-title mb-3">Edit Course: {course.code}</h2>

      {notice && <div className="alert alert-success py-2 small">{notice}</div>}
      {error && <div className="alert alert-danger py-2 small">{error}</div>}

      <div className="portal-card mb-3">
        <h5 className="mb-3">Course Details</h5>
        <form onSubmit={saveCourse}>
          <div className="row g-3">
            <div className="col-md-8">
              <label className="form-label">Title *</label>
              <input name="title" className="form-control" value={course.title || ''} onChange={handleCourseField} required />
            </div>
            <div className="col-md-4">
              <label className="form-label">Code *</label>
              <input name="code" className="form-control" value={course.code || ''} onChange={handleCourseField} required />
            </div>
            <div className="col-12">
              <label className="form-label">Short description *</label>
              <input name="shortDescription" className="form-control" value={course.shortDescription || ''} onChange={handleCourseField} required />
            </div>
            <div className="col-12">
              <label className="form-label">Description *</label>
              <textarea name="description" rows="3" className="form-control" value={course.description || ''} onChange={handleCourseField} required></textarea>
            </div>
            <div className="col-md-3">
              <label className="form-label">Duration *</label>
              <input name="duration" className="form-control" value={course.duration || ''} onChange={handleCourseField} required />
            </div>
            <div className="col-md-3">
              <label className="form-label">Price (KES) *</label>
              <input type="number" name="price" className="form-control" value={course.price || 0} onChange={handleCourseField} required />
            </div>
            <div className="col-md-3">
              <label className="form-label">Level</label>
              <select name="level" className="form-select" value={course.level || 'Beginner'} onChange={handleCourseField}>
                <option>Beginner</option><option>Intermediate</option><option>Advanced</option>
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label">Order</label>
              <input type="number" name="order" className="form-control" value={course.order || 0} onChange={handleCourseField} />
            </div>
            <div className="col-md-3 d-flex align-items-end">
              <div className="form-check">
                <input type="checkbox" className="form-check-input" id="e-isFlagship" name="isFlagship" checked={!!course.isFlagship} onChange={handleCourseField} />
                <label htmlFor="e-isFlagship" className="form-check-label">Flagship</label>
              </div>
            </div>
            <div className="col-md-3 d-flex align-items-end">
              <div className="form-check">
                <input type="checkbox" className="form-check-input" id="e-isPublished" name="isPublished" checked={!!course.isPublished} onChange={handleCourseField} />
                <label htmlFor="e-isPublished" className="form-check-label">Published</label>
              </div>
            </div>
            <div className="col-md-3"><label className="form-label">Offer Price (KES)</label><input type="number" name="offerPrice" className="form-control" value={course.offerPrice || 0} onChange={handleCourseField} /></div>
            <div className="col-md-5"><label className="form-label">Offer Label</label><input name="offerLabel" className="form-control" placeholder="e.g. 20% OFF" value={course.offerLabel || ''} onChange={handleCourseField} /></div>
            <div className="col-md-4 d-flex align-items-end"><div className="form-check"><input type="checkbox" id="e-isOffer" name="isOfferActive" className="form-check-input" checked={!!course.isOfferActive} onChange={handleCourseField} /><label htmlFor="e-isOffer" className="form-check-label">Offer Active</label></div></div>
            <div className="col-12">
              <button className="btn btn-dwa-gold" disabled={saving}>{saving ? 'Saving…' : 'Save Course'}</button>
            </div>
          </div>
        </form>
      </div>

      <div className="portal-card mb-3">
        <h5 className="mb-3">Modules & Lessons ({modules.length} module{modules.length === 1 ? '' : 's'})</h5>

        {modules.length === 0 && <p className="text-muted small">No modules yet. Add one below.</p>}

        {modules.map((m) => {
          const draft = getLessonDraft(m._id);
          return (
            <div key={m._id} className="border rounded p-3 mb-3">
              <div className="d-flex justify-content-between align-items-start mb-2">
                <div>
                  <div className="fw-bold">{m.title}</div>
                  {m.description && <div className="text-muted small">{m.description}</div>}
                  <div className="text-muted small">Order: {m.order} • {(m.lessons || []).length} lessons</div>
                </div>
                <div>
                  <span className={`badge ${m.isPublished ? 'bg-success' : 'bg-secondary'} me-2`}>
                    {m.isPublished ? 'Published' : 'Draft'}
                  </span>
                  <button className="btn btn-sm btn-outline-warning me-1" onClick={() => toggleModulePublish(m)}>Toggle</button>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => deleteModule(m)}>Delete</button>
                </div>
              </div>

              <div className="table-responsive mt-2">
                <table className="table table-sm align-middle mb-0">
                  <thead>
                    <tr className="small text-muted">
                      <th>Lesson</th><th>Type</th><th>Dur.</th><th>Order</th><th>State</th><th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {(m.lessons || []).map((l) => (
                      <tr key={l._id} className="small">
                        <td>{l.title}{l.isPreview && <span className="badge bg-warning text-dark ms-2">Preview</span>}</td>
                        <td>{l.type}</td>
                        <td>{l.durationMinutes || 0}m</td>
                        <td>{l.order}</td>
                        <td>
                          <span className={`badge ${l.isPublished ? 'bg-success' : 'bg-secondary'}`}>
                            {l.isPublished ? 'Published' : 'Draft'}
                          </span>
                        </td>
                        <td className="text-end">
                          <button className="btn btn-sm btn-outline-warning me-1" onClick={() => toggleLessonPublish(l)}>Toggle</button>
                          <button className="btn btn-sm btn-outline-danger" onClick={() => deleteLesson(l)}>Delete</button>
                        </td>
                      </tr>
                    ))}
                    {(m.lessons || []).length === 0 && (
                      <tr><td colSpan="6" className="text-muted small">No lessons yet.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="border-top pt-3 mt-3">
                <div className="fw-semibold small mb-2">Add Lesson</div>
                <div className="row g-2">
                  <div className="col-md-5">
                    <input className="form-control form-control-sm" placeholder="Lesson title"
                      value={draft.title}
                      onChange={(e) => setLessonDraftField(m._id, 'title', e.target.value)} />
                  </div>
                  <div className="col-md-2">
                    <select className="form-select form-select-sm"
                      value={draft.type}
                      onChange={(e) => setLessonDraftField(m._id, 'type', e.target.value)}>
                      <option value="video">video</option>
                      <option value="pdf">pdf</option>
                      <option value="worksheet">worksheet</option>
                      <option value="text">text</option>
                    </select>
                  </div>
                  <div className="col-md-2">
                    <input type="number" className="form-control form-control-sm" placeholder="Minutes"
                      value={draft.durationMinutes}
                      onChange={(e) => setLessonDraftField(m._id, 'durationMinutes', e.target.value)} />
                  </div>
                  <div className="col-md-1">
                    <input type="number" className="form-control form-control-sm" placeholder="Order"
                      value={draft.order}
                      onChange={(e) => setLessonDraftField(m._id, 'order', e.target.value)} />
                  </div>
                  <div className="col-md-2">
                    <button type="button" className="btn btn-sm btn-dwa-gold w-100" onClick={() => addLesson(m._id)}>Add</button>
                  </div>
                  <div className="col-md-6">
                    <input className="form-control form-control-sm" placeholder="Video URL (if type=video)"
                      value={draft.videoUrl}
                      onChange={(e) => setLessonDraftField(m._id, 'videoUrl', e.target.value)} />
                  </div>
                  <div className="col-md-6">
                    <input className="form-control form-control-sm" placeholder="Resource URL (pdf/worksheet)"
                      value={draft.resourceUrl}
                      onChange={(e) => setLessonDraftField(m._id, 'resourceUrl', e.target.value)} />
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        <div className="border-top pt-3 mt-3">
          <h6 className="mb-2">Add Module</h6>
          <form onSubmit={addModule}>
            <div className="row g-2">
              <div className="col-md-5">
                <input className="form-control form-control-sm" placeholder="Module title"
                  value={newModule.title}
                  onChange={(e) => setNewModule((n) => ({ ...n, title: e.target.value }))} />
              </div>
              <div className="col-md-4">
                <input className="form-control form-control-sm" placeholder="Description (optional)"
                  value={newModule.description}
                  onChange={(e) => setNewModule((n) => ({ ...n, description: e.target.value }))} />
              </div>
              <div className="col-md-1">
                <input type="number" className="form-control form-control-sm" placeholder="Order"
                  value={newModule.order}
                  onChange={(e) => setNewModule((n) => ({ ...n, order: e.target.value }))} />
              </div>
              <div className="col-md-2">
                <button className="btn btn-sm btn-dwa-navy w-100">Add Module</button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default AdminCourseEditor;
