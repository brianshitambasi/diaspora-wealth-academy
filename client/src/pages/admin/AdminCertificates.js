import React, { useEffect, useState } from 'react';
import api from '../../services/api';

const AdminCertificates = () => {
  const [items, setItems] = useState([]);
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [studentId, setStudentId] = useState('');
  const [courseId, setCourseId] = useState('');
  const [force, setForce] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const [cRes, sRes, coRes] = await Promise.all([
        api.get('/admin/certificates'),
        api.get('/admin/students', { params: { limit: 200 } }),
        api.get('/admin/courses')
      ]);
      setItems(cRes.data?.certificates || []);
      setStudents(sRes.data?.students || []);
      setCourses(coRes.data?.courses || []);
    } catch (e) {
      setError(e.response?.data?.message || 'Could not load');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const issue = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    if (!studentId || !courseId) { setError('Choose student and course'); return; }
    try {
      const res = await api.post('/admin/certificates', { studentId, courseId, force });
      setNotice(`Certificate issued: ${res.data?.certificate?.certificateNumber}`);
      setStudentId(''); setCourseId(''); setForce(false);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not issue');
    }
  };

  return (
    <>
      <h2 className="portal-title mb-3">Certificates</h2>
      {notice && <div className="alert alert-success py-2 small">{notice}</div>}
      {error && <div className="alert alert-danger py-2 small">{error}</div>}

      <div className="portal-card mb-3">
        <h5 className="mb-3">Issue Certificate Manually</h5>
        <form onSubmit={issue} className="row g-2 align-items-end">
          <div className="col-md-4">
            <label className="form-label">Student</label>
            <select className="form-select" value={studentId} onChange={(e) => setStudentId(e.target.value)}>
              <option value="">— Choose student —</option>
              {students.map((s) => <option key={s._id} value={s._id}>{s.name} ({s.email})</option>)}
            </select>
          </div>
          <div className="col-md-4">
            <label className="form-label">Course</label>
            <select className="form-select" value={courseId} onChange={(e) => setCourseId(e.target.value)}>
              <option value="">— Choose course —</option>
              {courses.map((c) => <option key={c._id} value={c._id}>{c.code} — {c.title}</option>)}
            </select>
          </div>
          <div className="col-md-2 d-flex align-items-end">
            <div className="form-check">
              <input type="checkbox" className="form-check-input" id="force" checked={force} onChange={(e) => setForce(e.target.checked)} />
              <label htmlFor="force" className="form-check-label small">Force issue</label>
            </div>
          </div>
          <div className="col-md-2">
            <button className="btn btn-dwa-gold w-100">Issue</button>
          </div>
          <div className="col-12">
            <div className="form-text">"Force issue" allows issuing even if the enrollment isn't 100% completed.</div>
          </div>
        </form>
      </div>

      <div className="portal-card">
        {loading ? (
          <div className="text-muted text-center py-4">Loading…</div>
        ) : items.length === 0 ? (
          <div className="text-muted text-center py-4">No certificates issued yet.</div>
        ) : (
          <div className="table-responsive">
            <table className="table table-sm align-middle mb-0">
              <thead>
                <tr className="small text-muted">
                  <th>Certificate #</th><th>Student</th><th>Course</th>
                  <th>Verification code</th><th>Issued</th>
                </tr>
              </thead>
              <tbody>
                {items.map((c) => (
                  <tr key={c._id} className="small">
                    <td><code>{c.certificateNumber}</code></td>
                    <td>{c.student?.name}<div className="text-muted" style={{ fontSize: '0.72rem' }}>{c.student?.email}</div></td>
                    <td>{c.course?.code} — {c.course?.title}</td>
                    <td><code>{c.verificationCode}</code></td>
                    <td>{new Date(c.issuedAt).toLocaleDateString()}</td>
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

export default AdminCertificates;
