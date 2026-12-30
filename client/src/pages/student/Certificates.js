import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

const Certificates = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    api.get('/student/certificates')
      .then((res) => { if (mounted) setItems(res.data?.certificates || []); })
      .catch(() => {})
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  if (loading) return <div className="text-muted py-5 text-center">Loading certificates…</div>;

  return (
    <>
      <h2 className="portal-title mb-3">My Certificates</h2>
      {items.length === 0 ? (
        <div className="portal-card text-center py-5">
          <i className="bi bi-award fs-1 text-muted"></i>
          <p className="text-muted mt-2 mb-2">Complete a course to earn your first certificate.</p>
          <Link to="/student/courses" className="btn btn-dwa-navy btn-sm">Go to My Courses</Link>
        </div>
      ) : (
        <div className="row g-3">
          {items.map((c) => (
            <div className="col-md-6" key={c._id}>
              <div className="portal-card">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <span className="course-code-badge">{c.course?.code || 'WFEA'}</span>
                  <i className="bi bi-patch-check-fill fs-4 text-warning"></i>
                </div>
                <h5 className="course-title mb-1" style={{ fontSize: '1.02rem' }}>{c.courseTitle}</h5>
                <div className="small text-muted mb-2">
                  Certificate #: <strong>{c.certificateNumber}</strong>
                </div>
                <div className="small text-muted mb-3">
                  Issued: {new Date(c.issuedAt).toLocaleDateString()}
                </div>
                <div className="d-flex gap-2">
                  <Link
                    to={`/verify/${c.verificationCode}`}
                    className="btn btn-dwa-navy btn-sm flex-grow-1"
                  >
                    <i className="bi bi-shield-check me-1"></i>Verify Certificate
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

export default Certificates;
