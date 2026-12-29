import React, { useEffect, useState } from 'react';
import api from '../../services/api';

const Announcements = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    api.get('/student/announcements')
      .then((res) => { if (mounted) setItems(res.data?.announcements || []); })
      .catch(() => {})
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  if (loading) return <div className="text-muted py-5 text-center">Loading announcements…</div>;

  return (
    <>
      <h2 className="portal-title mb-3">Announcements</h2>
      {items.length === 0 ? (
        <div className="portal-card text-muted">No announcements yet.</div>
      ) : (
        items.map((a) => (
          <div className="portal-card mb-3" key={a._id}>
            <div className="d-flex justify-content-between align-items-center mb-1">
              <h5 className="mb-0" style={{ color: 'var(--dwa-navy)' }}>
                {a.isPinned && <i className="bi bi-pin-angle-fill text-warning me-2"></i>}
                {a.title}
              </h5>
              <span className="text-muted small">
                {new Date(a.publishedAt || a.createdAt).toLocaleDateString()}
              </span>
            </div>
            {a.course && <span className="badge bg-secondary mb-2">{a.course.code} — {a.course.title}</span>}
            <p className="mb-0" style={{ whiteSpace: 'pre-wrap' }}>{a.content}</p>
          </div>
        ))
      )}
    </>
  );
};

export default Announcements;
