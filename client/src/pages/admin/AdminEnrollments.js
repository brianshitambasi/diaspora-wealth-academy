import React, { useEffect, useState } from 'react';
import api from '../../services/api';

const AdminEnrollments = () => {
  const [items, setItems] = useState([]);
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [filter, setFilter] = useState({ status: '' });
  const [studentId, setStudentId] = useState('');
  const [courseId, setCourseId] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [eRes, sRes, cRes] = await Promise.all([
        api.get('/admin/enrollments', { params: { limit: 50, ...(filter.status ? { status: filter.status } : {}) } }),
        api.get('/admin/students', { params: { limit: 200 } }),
        api.get('/admin/courses')
      ]);
      setItems(eRes.data?.enrollments || []);
      setStudents(sRes.data?.students || []);
      setCourses(cRes.data?.courses || []);
    } catch (e) {
      setError(e.response?.data?.message || 'Could not load');
    } finally {
      setLoading(false);
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, [filter.status]);

  const handleEnroll = async (e) => {
    e.preventDefault();
    setError('');
    if (!studentId || !courseId) { setError('Choose a student and a course'); return; }
    try {
      await api.post('/admin/enrollments', { studentId, courseId });
      setStudentId(''); setCourseId('');
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not enroll');
    }
  };

  const revoke = async (id) => {
    if (!window.confirm('Revoke this enrollment?')) return;
    try {
      await api.delete(`/admin/enrollments/${id}`);
      await load();
    } catch (e) {
      alert(e.response?.data?.message || 'Could not revoke');
    }
  };

  return (
    <>
      <h2 className="portal-title mb-3">Enrollments</h2>
      {error && <div className="alert alert-danger py-2 small">{error}</div>}

      <div className="portal-card mb-3">
        <h5 className="mb-3">Manual Enroll</h5>
        <form onSubmit={handleEnroll} className="row g-2 align-items-end">
          <div className="col-md-4">
            <label className="form-label">Student</label>
            <select className="form-select" value={studentId} onChange={(e) => setStudentId(e.target.value)}>
              <option value="">— Choose student —</option>
              {students.map((s) => (
                <option key={s._id} value={s._id}>{s.name} ({s.email})</option>
              ))}
            </select>
          </div>
          <div className="col-md-4">
            <label className="form-label">Course</label>
            <select className="form-select" value={courseId} onChange={(e) => setCourseId(e.target.value)}>
              <option value="">— Choose course —</option>
              {courses.map((c) => (
                <option key={c._id} value={c._id}>{c.code} — {c.title}</option>
              ))}
            </select>
          </div>
          <div className="col-md-2">
            <label className="form-label">Status filter</label>
            <select className="form-select" value={filter.status} onChange={(e) => setFilter({ status: e.target.value })}>
              <option value="">All</option>
              <option value="active">active</option>
              <option value="completed">completed</option>
              <option value="pending">pending</option>
            </select>
          </div>
          <div className="col-md-2">
            <button className="btn btn-dwa-gold w-100">Enroll</button>
          </div>
        </form>
      </div>

      <div className="portal-card">
        {loading ? (
          <div className="text-muted text-center py-4">Loading…</div>
        ) : items.length === 0 ? (
          <div className="text-muted text-center py-4">No enrollments found.</div>
        ) : (
          <div className="table-responsive">
            <table className="table table-sm align-middle mb-0">
              <thead>
                <tr className="small text-muted">
                  <th>Student</th><th>Course</th><th>Status</th><th>Progress</th>
                  <th>Enrolled</th><th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((e) => (
                  <tr key={e._id} className="small">
                    <td>{e.student?.name}<div className="text-muted" style={{ fontSize: '0.72rem' }}>{e.student?.email}</div></td>
                    <td>{e.course?.code} — {e.course?.title}</td>
                    <td><span className={`badge ${e.status === 'completed' ? 'bg-success' : 'bg-primary'}`}>{e.status}</span></td>
                    <td>{e.progressPercent}%</td>
                    <td>{new Date(e.enrolledAt).toLocaleDateString()}</td>
                    <td className="text-end">
                      <button className="btn btn-sm btn-outline-danger" onClick={() => revoke(e._id)}>Revoke</button>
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

export default AdminEnrollments;
