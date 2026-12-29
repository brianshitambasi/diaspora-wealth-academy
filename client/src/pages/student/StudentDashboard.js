import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

const StudentDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    api.get('/student/dashboard')
      .then((res) => { if (mounted) setData(res.data); })
      .catch((err) => { if (mounted) setError(err.response?.data?.message || 'Could not load dashboard'); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  if (loading) return <div className="text-muted py-5 text-center">Loading dashboard…</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!data) return null;

  const s = data.summary || {};
  const next = data.nextLiveClass;
  const anns = data.recentAnnouncements || [];

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <div>
          <h2 className="portal-title mb-1">Dashboard</h2>
          <p className="text-muted mb-0 small">Your learning summary at a glance.</p>
        </div>
        <Link to="/student/courses" className="btn btn-dwa-navy btn-sm">
          <i className="bi bi-journal-bookmark me-1"></i>My Courses
        </Link>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3">
          <div className="portal-stat-card">
            <div className="portal-stat-icon bg-primary-subtle text-primary"><i className="bi bi-journal-bookmark"></i></div>
            <div className="portal-stat-value">{s.enrolledCourses ?? 0}</div>
            <div className="portal-stat-label">Enrolled Courses</div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="portal-stat-card">
            <div className="portal-stat-icon bg-success-subtle text-success"><i className="bi bi-check2-circle"></i></div>
            <div className="portal-stat-value">{s.completedCourses ?? 0}</div>
            <div className="portal-stat-label">Completed Courses</div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="portal-stat-card">
            <div className="portal-stat-icon bg-warning-subtle text-warning"><i className="bi bi-graph-up"></i></div>
            <div className="portal-stat-value">{s.overallProgressPercent ?? 0}%</div>
            <div className="portal-stat-label">Overall Progress</div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="portal-stat-card">
            <div className="portal-stat-icon bg-info-subtle text-info"><i className="bi bi-award"></i></div>
            <div className="portal-stat-value">{s.certificates ?? 0}</div>
            <div className="portal-stat-label">Certificates</div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-7">
          <div className="portal-card h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="mb-0">Next Live Class</h5>
              <Link to="/student/live-classes" className="small">All live classes</Link>
            </div>
            {next ? (
              <div>
                <div className="fw-bold fs-5" style={{ color: 'var(--dwa-navy)' }}>{next.title}</div>
                {next.description && <p className="text-muted small mt-1">{next.description}</p>}
                <div className="d-flex flex-wrap gap-3 mt-2 small">
                  <span><i className="bi bi-calendar-event me-1 text-warning"></i>{new Date(next.scheduledAt).toLocaleString()}</span>
                  <span><i className="bi bi-clock me-1 text-warning"></i>{next.durationMinutes} min</span>
                  {next.course && <span className="badge bg-secondary">{next.course.code}</span>}
                </div>
                {next.meetingUrl && (
                  <a href={next.meetingUrl} target="_blank" rel="noreferrer" className="btn btn-dwa-gold btn-sm mt-3">
                    <i className="bi bi-camera-video me-1"></i>Join Live Class
                  </a>
                )}
              </div>
            ) : (
              <p className="text-muted mb-0">No upcoming live classes scheduled yet.</p>
            )}
          </div>
        </div>

        <div className="col-lg-5">
          <div className="portal-card h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="mb-0">Recent Announcements</h5>
              <Link to="/student/announcements" className="small">View all</Link>
            </div>
            {anns.length === 0 ? (
              <p className="text-muted mb-0">No announcements yet.</p>
            ) : (
              anns.map((a) => (
                <div key={a._id} className="border-bottom pb-2 mb-2">
                  <div className="fw-semibold small" style={{ color: 'var(--dwa-navy)' }}>
                    {a.isPinned && <i className="bi bi-pin-angle-fill text-warning me-1"></i>}
                    {a.title}
                  </div>
                  <div className="text-muted" style={{ fontSize: '0.8rem' }}>{a.content}</div>
                  <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                    {new Date(a.publishedAt || a.createdAt).toLocaleDateString()}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default StudentDashboard;
