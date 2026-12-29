import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

const MyCourses = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    api.get('/student/courses')
      .then((res) => { if (mounted) setItems(res.data?.courses || []); })
      .catch((err) => { if (mounted) setError(err.response?.data?.message || 'Could not load courses'); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  if (loading) return <div className="text-muted py-5 text-center">Loading your courses…</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <div>
          <h2 className="portal-title mb-1">My Courses</h2>
          <p className="text-muted mb-0 small">Continue where you left off.</p>
        </div>
        <Link to="/student/checkout" className="btn btn-dwa-gold btn-sm">
          <i className="bi bi-plus-circle me-1"></i>Enroll in a Course
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="portal-card text-center py-5">
          <i className="bi bi-journal-x fs-1 text-muted"></i>
          <h5 className="mt-2">You are not enrolled in any course yet</h5>
          <p className="text-muted small">Browse the academy courses or join a membership to unlock all 7 courses.</p>
          <div className="d-flex justify-content-center gap-2">
            <Link to="/courses" className="btn btn-dwa-navy btn-sm">Browse Courses</Link>
            <Link to="/student/checkout" className="btn btn-dwa-gold btn-sm">Pay via M-Pesa</Link>
          </div>
        </div>
      ) : (
        <div className="row g-4">
          {items.map((item) => (
            <div className="col-md-6 col-xl-4" key={item.enrollmentId || item.course._id}>
              <div className="portal-card h-100 d-flex flex-column">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <span className="course-code-badge">{item.course.code}</span>
                  <span className={`badge ${item.status === 'completed' ? 'bg-success' : 'bg-primary'}`}>
                    {item.status}
                  </span>
                </div>
                <h5 className="course-title mb-2" style={{ fontSize: '1.05rem' }}>{item.course.title}</h5>
                <p className="text-muted small flex-grow-1">{item.course.shortDescription}</p>

                <div className="mb-2">
                  <div className="d-flex justify-content-between small mb-1">
                    <span>Progress</span>
                    <strong>{item.progressPercent}%</strong>
                  </div>
                  <div className="progress" style={{ height: 8 }}>
                    <div
                      className={`progress-bar ${item.progressPercent >= 100 ? 'bg-success' : 'bg-warning'}`}
                      style={{ width: `${item.progressPercent}%` }}
                    ></div>
                  </div>
                  <div className="text-muted mt-1" style={{ fontSize: '0.75rem' }}>
                    {item.completedLessons} / {item.totalLessons} lessons completed
                  </div>
                </div>

                <Link
                  to={`/student/courses/${item.course._id}`}
                  className="btn btn-dwa-navy btn-sm w-100"
                >
                  {item.progressPercent === 0 ? 'Start Course' : 'Continue Learning'}
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
};

export default MyCourses;
