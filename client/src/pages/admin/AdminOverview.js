import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

const AdminOverview = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let m = true;
    api.get('/admin/analytics/overview')
      .then((r) => { if (m) setData(r.data); })
      .catch((e) => { if (m) setError(e.response?.data?.message || 'Could not load analytics'); })
      .finally(() => { if (m) setLoading(false); });
    return () => { m = false; };
  }, []);

  if (loading) return <div className="text-muted py-5 text-center">Loading analytics…</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!data) return null;

  const s = data.summary || {};
  const recent = data.recent || { students: [], enrollments: [], payments: [] };
  const top = data.topCourses || [];

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <div>
          <h2 className="portal-title mb-1">Overview</h2>
          <p className="text-muted mb-0 small">Key metrics across the academy.</p>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3">
          <div className="portal-stat-card">
            <div className="portal-stat-icon bg-primary-subtle text-primary"><i className="bi bi-people"></i></div>
            <div className="portal-stat-value">{s.totalStudents ?? 0}</div>
            <div className="portal-stat-label">Students ({s.activeStudents ?? 0} active)</div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="portal-stat-card">
            <div className="portal-stat-icon bg-success-subtle text-success"><i className="bi bi-journal-bookmark"></i></div>
            <div className="portal-stat-value">{s.totalCourses ?? 0}</div>
            <div className="portal-stat-label">Courses ({s.publishedCourses ?? 0} published)</div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="portal-stat-card">
            <div className="portal-stat-icon bg-warning-subtle text-warning"><i className="bi bi-person-check"></i></div>
            <div className="portal-stat-value">{s.totalEnrollments ?? 0}</div>
            <div className="portal-stat-label">Enrollments ({s.completedEnrollments ?? 0} completed)</div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="portal-stat-card">
            <div className="portal-stat-icon bg-info-subtle text-info"><i className="bi bi-cash-coin"></i></div>
            <div className="portal-stat-value">KES {Number(s.revenue || 0).toLocaleString()}</div>
            <div className="portal-stat-label">{s.paidTransactions ?? 0} paid transactions</div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-7">
          <div className="portal-card">
            <h5 className="mb-3">Recent Enrollments</h5>
            {recent.enrollments.length === 0 ? (
              <p className="text-muted small mb-0">No enrollments yet.</p>
            ) : (
              <div className="table-responsive">
                <table className="table table-sm align-middle mb-0">
                  <thead>
                    <tr className="small text-muted">
                      <th>Student</th><th>Course</th><th>Status</th><th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recent.enrollments.map((e) => (
                      <tr key={e._id} className="small">
                        <td>{e.student?.name || '—'}</td>
                        <td>{e.course?.code} — {e.course?.title?.slice(0, 30)}</td>
                        <td><span className={`badge ${e.status === 'completed' ? 'bg-success' : 'bg-primary'}`}>{e.status}</span></td>
                        <td>{new Date(e.enrolledAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="portal-card mt-3">
            <h5 className="mb-3">Recent Payments</h5>
            {recent.payments.length === 0 ? (
              <p className="text-muted small mb-0">No payments yet.</p>
            ) : (
              <div className="table-responsive">
                <table className="table table-sm align-middle mb-0">
                  <thead>
                    <tr className="small text-muted">
                      <th>User</th><th>Item</th><th>Amount</th><th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recent.payments.map((p) => (
                      <tr key={p._id} className="small">
                        <td>{p.user?.name || '—'}</td>
                        <td>{p.itemType}{p.planCode ? ` (${p.planCode})` : p.course ? ` (${p.course.code})` : ''}</td>
                        <td>KES {Number(p.amount).toLocaleString()}</td>
                        <td>
                          <span className={`badge ${p.status === 'success' ? 'bg-success' : p.status === 'failed' ? 'bg-danger' : p.status === 'cancelled' ? 'bg-secondary' : 'bg-warning text-dark'}`}>
                            {p.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <div className="col-lg-5">
          <div className="portal-card">
            <h5 className="mb-3">Top Courses</h5>
            {top.length === 0 ? (
              <p className="text-muted small mb-0">No enrollment data yet.</p>
            ) : (
              top.map((t) => (
                <div key={t.courseId} className="d-flex justify-content-between align-items-center py-2 border-bottom">
                  <div>
                    <span className="course-code-badge me-2">{t.code}</span>
                    <span className="small">{t.title}</span>
                  </div>
                  <span className="badge bg-primary">{t.enrollments} enrolled</span>
                </div>
              ))
            )}
          </div>

          <div className="portal-card mt-3">
            <h5 className="mb-3">Recent Students</h5>
            {recent.students.length === 0 ? (
              <p className="text-muted small mb-0">No students yet.</p>
            ) : (
              recent.students.map((u) => (
                <div key={u._id} className="d-flex justify-content-between align-items-center py-2 border-bottom small">
                  <div>
                    <div className="fw-semibold">{u.name}</div>
                    <div className="text-muted" style={{ fontSize: '0.74rem' }}>{u.email}</div>
                  </div>
                  <span className="text-muted" style={{ fontSize: '0.74rem' }}>
                    {new Date(u.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))
            )}
          </div>

          <div className="portal-card mt-3">
            <h5 className="mb-2">Quick Actions</h5>
            <div className="d-grid gap-2">
              <Link to="/admin/courses" className="btn btn-dwa-navy btn-sm"><i className="bi bi-plus-circle me-1"></i>Manage Courses</Link>
              <Link to="/admin/announcements" className="btn btn-dwa-gold btn-sm"><i className="bi bi-megaphone me-1"></i>New Announcement</Link>
              <Link to="/admin/live-classes" className="btn btn-dwa-navy btn-sm"><i className="bi bi-camera-video me-1"></i>Schedule Live Class</Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminOverview;
