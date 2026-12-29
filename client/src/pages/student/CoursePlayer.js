import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../../services/api';

const LessonBody = ({ lesson }) => {
  if (!lesson) return null;

  if (lesson.type === 'video' && lesson.videoUrl) {
    return (
      <div>
        <div className="ratio ratio-16x9 mb-3">
          <video src={lesson.videoUrl} controls className="rounded" style={{ background: '#000' }} />
        </div>
        <p className="text-muted small">If the video does not play above, <a href={lesson.videoUrl} target="_blank" rel="noreferrer">open it in a new tab</a>.</p>
      </div>
    );
  }
  if (lesson.type === 'pdf' || lesson.type === 'worksheet') {
    return (
      <div>
        <div className="p-4 border rounded bg-light text-center mb-3">
          <i className="bi bi-file-earmark-pdf fs-1 text-danger"></i>
          <h5 className="mt-2">{lesson.title}</h5>
          <p className="text-muted small mb-3">Downloadable learning material</p>
          {lesson.resourceUrl ? (
            <a href={lesson.resourceUrl} target="_blank" rel="noreferrer" className="btn btn-dwa-gold btn-sm">
              <i className="bi bi-download me-1"></i>Open / Download Resource
            </a>
          ) : (
            <span className="text-muted small">Resource link not available yet.</span>
          )}
        </div>
      </div>
    );
  }
  if (lesson.type === 'text') {
    return (
      <div className="p-3 bg-light rounded" style={{ whiteSpace: 'pre-wrap', lineHeight: 1.8 }}>
        {lesson.content || lesson.description || 'No text content provided.'}
      </div>
    );
  }
  return <p className="text-muted">Lesson content will be available soon.</p>;
};

const CoursePlayer = () => {
  const { courseId } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeLesson, setActiveLesson] = useState(null);
  const [marking, setMarking] = useState(false);
  const [notice, setNotice] = useState('');

  const loadCourse = async () => {
    try {
      const res = await api.get(`/student/courses/${courseId}`);
      setData(res.data);
      const allLessons = (res.data.modules || []).flatMap((m) => m.lessons || []);
      const firstIncomplete = allLessons.find((l) => !l.isCompleted) || allLessons[0] || null;
      setActiveLesson((prev) => {
        if (!prev) return firstIncomplete;
        const refreshed = allLessons.find((l) => l._id === prev._id);
        return refreshed || firstIncomplete;
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load course');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    setError('');
    loadCourse();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId]);

  const allLessons = useMemo(
    () => (data?.modules || []).flatMap((m) => (m.lessons || []).map((l) => ({ ...l, moduleTitle: m.title }))),
    [data]
  );

  const handleMarkComplete = async () => {
    if (!activeLesson || activeLesson.isCompleted) return;
    setMarking(true);
    setNotice('');
    try {
      const res = await api.post(`/student/lessons/${activeLesson._id}/complete`);
      setNotice(res.data?.message || 'Lesson completed');
      await loadCourse();
    } catch (err) {
      setNotice(err.response?.data?.message || 'Could not mark lesson complete');
    } finally {
      setMarking(false);
    }
  };

  if (loading) return <div className="text-muted py-5 text-center">Loading course…</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!data) return null;

  const { course, enrollment, modules } = data;

  return (
    <>
      <div className="d-flex justify-content-between align-items-start mb-3 flex-wrap gap-2">
        <div>
          <Link to="/student/courses" className="small text-decoration-none">
            <i className="bi bi-arrow-left me-1"></i>Back to My Courses
          </Link>
          <h2 className="portal-title mt-1 mb-0">{course.title}</h2>
          <div className="text-muted small">{course.code} • {course.duration}</div>
        </div>
        <div className="text-end">
          <div className="small text-muted">Course progress</div>
          <div className="fw-bold fs-5" style={{ color: 'var(--dwa-navy)' }}>
            {enrollment.progressPercent}%
          </div>
          <div className="progress mt-1" style={{ height: 8, width: 160 }}>
            <div
              className={`progress-bar ${enrollment.progressPercent >= 100 ? 'bg-success' : 'bg-warning'}`}
              style={{ width: `${enrollment.progressPercent}%` }}
            ></div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-8">
          <div className="portal-card">
            {activeLesson ? (
              <>
                <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
                  <div>
                    <div className="small text-muted">{activeLesson.moduleTitle}</div>
                    <h4 className="mb-0" style={{ color: 'var(--dwa-navy)' }}>{activeLesson.title}</h4>
                    {activeLesson.description && (
                      <p className="text-muted small mb-0 mt-1">{activeLesson.description}</p>
                    )}
                  </div>
                  {activeLesson.isCompleted ? (
                    <span className="badge bg-success"><i className="bi bi-check2 me-1"></i>Completed</span>
                  ) : (
                    <button
                      className="btn btn-dwa-gold btn-sm"
                      onClick={handleMarkComplete}
                      disabled={marking}
                    >
                      {marking ? 'Saving…' : 'Mark as Complete'}
                    </button>
                  )}
                </div>

                {notice && <div className="alert alert-info py-2 small">{notice}</div>}

                <LessonBody lesson={activeLesson} />

                {activeLesson.isCompleted && enrollment.progressPercent >= 100 && (
                  <div className="alert alert-success mt-3 mb-0">
                    <i className="bi bi-award me-2"></i>
                    Course complete! Your certificate is available in{' '}
                    <Link to="/student/certificates" className="fw-bold">Certificates</Link>.
                  </div>
                )}
              </>
            ) : (
              <p className="text-muted mb-0">No lessons published in this course yet.</p>
            )}
          </div>
        </div>

        <div className="col-lg-4">
          <div className="portal-card">
            <h6 className="text-uppercase text-muted small mb-3">Course Curriculum</h6>
            {modules.length === 0 ? (
              <p className="text-muted small mb-0">No modules yet.</p>
            ) : (
              modules.map((mod) => (
                <div key={mod._id} className="mb-3">
                  <div className="fw-semibold small mb-1" style={{ color: 'var(--dwa-navy)' }}>
                    {mod.title}
                  </div>
                  <div className="list-group list-group-flush">
                    {(mod.lessons || []).map((les) => {
                      const isActive = activeLesson && activeLesson._id === les._id;
                      return (
                        <button
                          key={les._id}
                          type="button"
                          onClick={() => { setActiveLesson({ ...les, moduleTitle: mod.title }); setNotice(''); }}
                          className={`list-group-item list-group-item-action px-2 py-2 d-flex justify-content-between align-items-center ${isActive ? 'active' : ''}`}
                          style={{ fontSize: '0.84rem' }}
                        >
                          <span>
                            <i className={`bi ${les.isCompleted ? 'bi-check-circle-fill text-success' : 'bi-play-circle'} me-2`}></i>
                            {les.title}
                          </span>
                          <span className="small opacity-75">
                            {les.durationMinutes ? `${les.durationMinutes}m` : les.type}
                          </span>
                        </button>
                      );
                    })}
                    {(mod.lessons || []).length === 0 && (
                      <div className="text-muted small py-1">Lessons coming soon.</div>
                    )}
                  </div>
                </div>
              ))
            )}

            <div className="text-muted small mt-2">
              {allLessons.length} lessons total • {enrollment.completedLessons} completed
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CoursePlayer;
