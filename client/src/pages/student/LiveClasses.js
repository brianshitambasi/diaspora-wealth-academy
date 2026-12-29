import React, { useEffect, useState } from 'react';
import api from '../../services/api';

const LiveClasses = () => {
  const [data, setData] = useState({ upcoming: [], past: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    api.get('/student/live-classes')
      .then((res) => { if (mounted) setData({ upcoming: res.data?.upcoming || [], past: res.data?.past || [] }); })
      .catch(() => {})
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  if (loading) return <div className="text-muted py-5 text-center">Loading live classes…</div>;

  const renderList = (list, isPast) =>
    list.length === 0 ? (
      <p className="text-muted small">No {isPast ? 'past' : 'upcoming'} live classes.</p>
    ) : (
      list.map((lc) => (
        <div className="portal-card mb-3" key={lc._id}>
          <div className="d-flex justify-content-between flex-wrap gap-2">
            <div>
              <h5 className="mb-1" style={{ color: 'var(--dwa-navy)' }}>{lc.title}</h5>
              {lc.description && <p className="text-muted small mb-1">{lc.description}</p>}
              <div className="small text-muted">
                <i className="bi bi-calendar-event me-1"></i>
                {new Date(lc.scheduledAt).toLocaleString()} • {lc.durationMinutes} min
                {lc.course && <span className="ms-2 badge bg-secondary">{lc.course.code}</span>}
              </div>
            </div>
            <div>
              {!isPast && lc.meetingUrl && (
                <a href={lc.meetingUrl} target="_blank" rel="noreferrer" className="btn btn-dwa-gold btn-sm">
                  Join Class
                </a>
              )}
              {isPast && lc.recordingUrl && (
                <a href={lc.recordingUrl} target="_blank" rel="noreferrer" className="btn btn-dwa-navy btn-sm">
                  Watch Recording
                </a>
              )}
            </div>
          </div>
        </div>
      ))
    );

  return (
    <>
      <h2 className="portal-title mb-3">Live Classes</h2>
      <h6 className="text-uppercase text-muted small mb-2">Upcoming</h6>
      {renderList(data.upcoming, false)}
      <h6 className="text-uppercase text-muted small mt-4 mb-2">Past Sessions</h6>
      {renderList(data.past, true)}
    </>
  );
};

export default LiveClasses;
