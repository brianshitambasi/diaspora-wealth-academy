import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

const ProgressPage = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    api.get('/student/progress')
      .then((res) => { if (mounted) setCourses(res.data?.courses || []); })
      .catch(() => {})
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  if (loading) return <div className="text-muted py-5 text-center">Loading progress…</div>;

  return (
    <>
      <h2 className="portal-title mb-3">Learning Progress</h2>
      {courses.length === 0 ? (
        <div className="portal-card text-center py-5">
          <p className="text-muted mb-2">No enrollment progress yet.</p>
          <Link to="/student/courses" className="btn btn-dwa-navy btn-sm">Go to My Courses</Link>
        </div>
      ) : (
        <div className="row g-3">
          {courses.map((c) => (
            <div className="col-md-6" key={c.courseId}>
              <div className="portal-card">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <div>
                    <div className="course-code-badge">{c.courseCode}</div>
                    <h5 className="course-title mb-1" style={{ fontSize: '1rem' }}>{c.courseTitle}</h5>
                  </div>
                  <span className={`badge ${c.status === 'completed' ? 'bg-success' : 'bg-primary'}`}>
                    {c.status}
                  </span>
                </div>
                <div className="d-flex justify-content-between small mb-1">
                  <span>{c.completedLessons} / {c.totalLessons} lessons</span>
                  <strong>{c.progressPercent}%</strong>
                </div>
                <div className="progress mb-3" style={{ height: 8 }}>
                  <div
                    className={`progress-bar ${c.progressPercent >= 100 ? 'bg-success' : 'bg-warning'}`}
                    style={{ width: `${c.progressPercent}%` }}
                  ></div>
                </div>
                <div className="d-flex justify-content-between align-items-center">
                  <span className="text-muted" style={{ fontSize: '0.76rem' }}>
                    Enrolled {new Date(c.enrolledAt).toLocaleDateString()}
                  </span>
                  <Link to={`/student/courses/${c.courseId}`} className="btn btn-sm btn-dwa-navy">
                    Open
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
};

export default ProgressPage;
