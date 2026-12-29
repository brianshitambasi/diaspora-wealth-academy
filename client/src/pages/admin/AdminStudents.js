import React, { useEffect, useState } from 'react';
import api from '../../services/api';

const AdminStudents = () => {
  const [students, setStudents] = useState([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [detail, setDetail] = useState(null);
  const [busyId, setBusyId] = useState('');

  const load = async (q = search) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/admin/students', { params: { limit: 50, search: q } });
      setStudents(res.data?.students || []);
      setTotal(res.data?.total || 0);
    } catch (e) {
      setError(e.response?.data?.message || 'Could not load students');
    } finally {
      setLoading(false);
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(''); }, []);

  const openDetail = async (id) => {
    try {
      const res = await api.get(`/admin/students/${id}`);
      setDetail(res.data);
    } catch (e) {
      alert(e.response?.data?.message || 'Could not load student');
    }
  };

  const toggleActive = async (s) => {
    setBusyId(s._id);
    try {
      await api.patch(`/admin/students/${s._id}/status`, { isActive: !s.isActive });
      await load();
      if (detail && detail.student._id === s._id) {
        await openDetail(s._id);
      }
    } catch (e) {
      alert(e.response?.data?.message || 'Could not update status');
    } finally {
      setBusyId('');
    }
  };

  return (
    <>
      <h2 className="portal-title mb-3">Students</h2>
      {error && <div className="alert alert-danger py-2 small">{error}</div>}

      <div className="portal-card mb-3">
        <div className="d-flex gap-2">
          <input
            className="form-control"
            placeholder="Search by name, email or phone…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') load(search); }}
          />
          <button className="btn btn-dwa-navy" onClick={() => load(search)}>Search</button>
          <button className="btn btn-outline-secondary" onClick={() => { setSearch(''); load(''); }}>Reset</button>
        </div>
        <div className="text-muted small mt-2">{total} student(s) found</div>
      </div>

      <div className="portal-card">
        {loading ? (
          <div className="text-muted text-center py-4">Loading…</div>
        ) : students.length === 0 ? (
          <div className="text-muted text-center py-4">No students match your search.</div>
        ) : (
          <div className="table-responsive">
            <table className="table table-sm align-middle mb-0">
              <thead>
                <tr className="small text-muted">
                  <th>Name</th><th>Email</th><th>Phone</th><th>Country</th>
                  <th>Enrollments</th><th>Status</th><th></th>
                </tr>
              </thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s._id} className="small">
                    <td className="fw-semibold">{s.name}</td>
                    <td>{s.email}</td>
                    <td>{s.phone}</td>
                    <td>{s.country || '—'}</td>
                    <td>{s.enrollmentCount ?? 0}</td>
                    <td>
                      <span className={`badge ${s.isActive ? 'bg-success' : 'bg-secondary'}`}>
                        {s.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="text-end">
                      <button className="btn btn-sm btn-outline-primary me-1" onClick={() => openDetail(s._id)}>
                        View
                      </button>
                      <button
                        className={`btn btn-sm ${s.isActive ? 'btn-outline-danger' : 'btn-outline-success'}`}
                        onClick={() => toggleActive(s)}
                        disabled={busyId === s._id}
                      >
                        {s.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {detail && (
        <div className="portal-card mt-3">
          <div className="d-flex justify-content-between align-items-start mb-3">
            <div>
              <h5 className="mb-1">{detail.student.name}</h5>
              <div className="text-muted small">{detail.student.email} • {detail.student.phone}</div>
            </div>
            <button className="btn btn-sm btn-outline-secondary" onClick={() => setDetail(null)}>Close</button>
          </div>
          <h6 className="text-uppercase text-muted small mb-2">Enrollments ({detail.enrollments.length})</h6>
          {detail.enrollments.length === 0 ? (
            <p className="text-muted small mb-0">Not enrolled in any course.</p>
          ) : (
            <table className="table table-sm align-middle mb-0">
              <thead>
                <tr className="small text-muted">
                  <th>Course</th><th>Status</th><th>Progress</th><th>Enrolled</th>
                </tr>
              </thead>
              <tbody>
                {detail.enrollments.map((e) => (
                  <tr key={e._id} className="small">
                    <td>{e.course?.code} — {e.course?.title}</td>
                    <td><span className={`badge ${e.status === 'completed' ? 'bg-success' : 'bg-primary'}`}>{e.status}</span></td>
                    <td>{e.progressPercent}%</td>
                    <td>{new Date(e.enrolledAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </>
  );
};

export default AdminStudents;
