import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { FALLBACK_COURSES } from '../data/fallbackData';
import { useAuth } from '../context/AuthContext';
import { getCheckoutPath, loginWithNext } from '../utils/authNav';

const Courses = () => {
  const { token, user } = useAuth();
  const [courses, setCourses] = useState(FALLBACK_COURSES);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    api.get('/public/courses')
      .then((res) => {
        if (mounted && res.data?.courses?.length) setCourses(res.data.courses);
      })
      .catch(() => {})
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  const portalPath = user?.role === 'admin' ? '/admin' : '/student';

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="section-kicker">Courses & Programs</span>
          <h1>Seven courses. One complete financial pathway.</h1>
          <p>
            From pre-departure readiness to wealth preservation for your family —
            every course is practical, affordable and designed for migrant workers.
          </p>
        </div>
      </section>

      <section className="dwa-section">
        <div className="container">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2 className="section-title mb-0">All Courses</h2>
            {loading && <span className="text-muted small">Loading…</span>}
          </div>

          <div className="row g-4">
            {courses.map((course) => {
              const checkoutTarget = getCheckoutPath({ type: 'course', courseId: course._id });
              const enrollHref = token ? checkoutTarget : loginWithNext(checkoutTarget);
              return (
                <div className="col-md-6 col-lg-4" key={course._id || course.code}>
                  <div className="dwa-card d-flex flex-column">
                    <div className="d-flex justify-content-between align-items-start">
                      <span className="course-code-badge">{course.code}</span>
                      {course.isFlagship && (
                        <span className="course-code-badge flagship-badge">
                          <i className="bi bi-star-fill me-1"></i>Flagship
                        </span>
                      )}
                    </div>
                    <h3 className="course-title">{course.title}</h3>
                    <p className="course-desc">{course.shortDescription}</p>
                    <div className="mt-auto">
                      <div className="course-meta">
                        <span><i className="bi bi-clock me-1"></i>{course.duration}</span>
                        <span className="course-price">{course.isOfferActive && Number(course.offerPrice)>0 ? (<><span className="text-muted text-decoration-line-through me-1" style={{fontSize:'0.8em'}}>{course.currency||'KES'} {Number(course.price).toLocaleString()}</span><span className="text-danger">{course.currency||'KES'} {Number(course.offerPrice).toLocaleString()}</span></>) : (<>{course.currency||'KES'} {Number(course.price).toLocaleString()}</>)}</span>
                      </div>
                      <div className="d-flex gap-2 mt-3">
                        <Link to={`/courses/${course.slug}`} className="btn btn-dwa-navy btn-sm flex-grow-1 py-2">
                          Course Details
                        </Link>
                        <Link to={enrollHref} className="btn btn-dwa-gold btn-sm py-2 px-3">
                          Enroll
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="text-center mt-5">
            <div className="dwa-card mx-auto" style={{ maxWidth: 720 }}>
              <h4 style={{ color: 'var(--dwa-navy)' }}>
                {token ? 'Ready to continue learning?' : 'Not sure where to start?'}
              </h4>
              <p className="section-subtitle mx-auto mb-3">
                {token
                  ? 'Open your student portal to access your enrolled courses, lessons, progress and certificates.'
                  : 'Start with DWA-C1: Financial Readiness Before Travelling Abroad, or become a member to unlock all 7 courses and live sessions.'}
              </p>
              <div className="d-flex justify-content-center flex-wrap gap-3">
                {token ? (
                  <>
                    <Link to={portalPath} className="btn btn-dwa-gold">Open My Portal</Link>
                    <Link to="/student/checkout" className="btn btn-dwa-navy">Pay via M-Pesa</Link>
                  </>
                ) : (
                  <>
                    <Link to="/register" className="btn btn-dwa-gold">Join the Academy</Link>
                    <Link to="/membership" className="btn btn-dwa-navy">See Membership Plans</Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Courses;
