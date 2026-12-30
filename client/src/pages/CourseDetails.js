import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../services/api';
import { FALLBACK_COURSES } from '../data/fallbackData';
import { useAuth } from '../context/AuthContext';
import { getCheckoutPath, loginWithNext } from '../utils/authNav';

const CourseDetails = () => {
  const { slug } = useParams();
  const { token } = useAuth();
  const [course, setCourse] = useState(null);
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setNotFound(false);

    api.get(`/public/courses/${slug}`)
      .then((res) => {
        if (!mounted) return;
        setCourse(res.data.course);
        setModules(res.data.modules || []);
      })
      .catch(() => {
        if (!mounted) return;
        const fb = FALLBACK_COURSES.find((c) => c.slug === slug);
        if (fb) {
          setCourse(fb);
          setModules([]);
        } else {
          setNotFound(true);
        }
      })
      .finally(() => { if (mounted) setLoading(false); });

    return () => { mounted = false; };
  }, [slug]);

  if (loading) {
    return (
      <div className="container stub-page text-center">
        <p className="text-muted">Loading course…</p>
      </div>
    );
  }

  if (notFound || !course) {
    return (
      <div className="container stub-page text-center">
        <h2 className="section-title">Course not found</h2>
        <p className="section-subtitle mx-auto mb-4">
          The course you are looking for does not exist or is no longer available.
        </p>
        <Link to="/courses" className="btn btn-dwa-navy">Back to Courses</Link>
      </div>
    );
  }

  const enrollTarget = getCheckoutPath({ type: 'course', courseId: course._id });
  const enrollHref = token ? enrollTarget : loginWithNext(enrollTarget);

  const membershipTarget = getCheckoutPath({ type: 'membership', plan: 'six_month' });
  const membershipHref = token ? membershipTarget : '/membership';

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="mb-2">
            <Link to="/courses" className="text-white-50 small" style={{ textDecoration: 'none' }}>
              <i className="bi bi-arrow-left me-1"></i>All Courses
            </Link>
          </div>
          <div className="d-flex flex-wrap gap-2 mb-2">
            <span className="course-code-badge">{course.code}</span>
            {course.isFlagship && (
              <span className="course-code-badge flagship-badge">
                <i className="bi bi-star-fill me-1"></i>Flagship Programme
              </span>
            )}
          </div>
          <h1>{course.title}</h1>
          <p>{course.shortDescription}</p>
        </div>
      </section>

      <section className="dwa-section">
        <div className="container">
          <div className="row g-5">
            <div className="col-lg-8">
              <h3 style={{ color: 'var(--dwa-navy)' }}>About this course</h3>
              <p className="section-subtitle mb-4" style={{ maxWidth: '100%' }}>{course.description}</p>

              {course.learningObjectives?.length > 0 && (
                <>
                  <h4 style={{ color: 'var(--dwa-navy)' }}>What you will learn</h4>
                  <div className="row g-2 mb-4">
                    {course.learningObjectives.map((obj) => (
                      <div className="col-md-6" key={obj}>
                        <div className="d-flex align-items-start gap-2 py-1">
                          <i className="bi bi-check-circle-fill" style={{ color: 'var(--dwa-gold)', marginTop: 2 }}></i>
                          <span style={{ fontSize: '0.94rem' }}>{obj}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}

              <h4 style={{ color: 'var(--dwa-navy)' }}>Course modules</h4>
              {modules.length === 0 ? (
                <p className="text-muted">Modules will be available soon.</p>
              ) : (
                <div className="accordion" id="modulesAccordion">
                  {modules.map((mod, idx) => (
                    <div className="accordion-item mb-2" key={mod._id} style={{ border: '1px solid var(--dwa-border)', borderRadius: 10, overflow: 'hidden' }}>
                      <h2 className="accordion-header">
                        <button
                          className={`accordion-button ${idx === 0 ? '' : 'collapsed'}`}
                          type="button"
                          data-bs-toggle="collapse"
                          data-bs-target={`#mod-${mod._id}`}
                          aria-expanded={idx === 0 ? 'true' : 'false'}
                        >
                          <strong>{mod.title}</strong>
                        </button>
                      </h2>
                      <div
                        id={`mod-${mod._id}`}
                        className={`accordion-collapse collapse ${idx === 0 ? 'show' : ''}`}
                        data-bs-parent="#modulesAccordion"
                      >
                        <div className="accordion-body">
                          {mod.description && <p className="text-muted small mb-2">{mod.description}</p>}
                          <ul className="list-unstyled mb-0">
                            {(mod.lessons || []).map((les) => (
                              <li key={les._id} className="d-flex justify-content-between align-items-center py-2 border-bottom">
                                <span>
                                  <i className="bi bi-play-circle me-2" style={{ color: 'var(--dwa-navy)' }}></i>
                                  {les.title}
                                  {les.isPreview && (
                                    <span className="badge bg-warning text-dark ms-2">Preview</span>
                                  )}
                                </span>
                                <span className="text-muted small">
                                  {les.durationMinutes ? `${les.durationMinutes} min` : les.type}
                                </span>
                              </li>
                            ))}
                            {(!mod.lessons || mod.lessons.length === 0) && (
                              <li className="text-muted small">Lessons coming soon.</li>
                            )}
                          </ul>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="col-lg-4">
              <div className="dwa-card" style={{ position: 'sticky', top: 90 }}>
                <div className="pricing-amount mb-0">
                  {course.currency || 'KES'} {Number(course.price || 0).toLocaleString()}
                </div>
                <div className="text-muted small mb-3">One-time course access</div>

                <div className="d-flex justify-content-between py-2 border-bottom">
                  <span className="text-muted small">Duration</span>
                  <strong className="small">{course.duration}</strong>
                </div>
                <div className="d-flex justify-content-between py-2 border-bottom">
                  <span className="text-muted small">Level</span>
                  <strong className="small">{course.level || 'Beginner'}</strong>
                </div>
                <div className="d-flex justify-content-between py-2 border-bottom mb-3">
                  <span className="text-muted small">Certificate</span>
                  <strong className="small">On completion</strong>
                </div>

                <Link to={enrollHref} className="btn btn-dwa-gold w-100 mb-2">
                  {token ? 'Enroll & Pay via M-Pesa' : 'Login & Enroll'}
                </Link>
                <Link to={membershipHref} className="btn btn-dwa-navy w-100">
                  {token ? 'Get 6-Month Membership' : 'Unlock All Courses via Membership'}
                </Link>

                <div className="trust-note mt-3 small">
                  Questions before enrolling? <Link to="/contact" className="fw-bold">Contact us</Link>.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default CourseDetails;
