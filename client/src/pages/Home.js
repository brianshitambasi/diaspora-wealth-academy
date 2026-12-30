import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { FALLBACK_COURSES, FALLBACK_PRICING, FLAGSHIP_FEATURES } from '../data/fallbackData';
import { useAuth } from '../context/AuthContext';
import { getCheckoutPath, loginWithNext } from '../utils/authNav';

const TARGET_AUDIENCE = [
  { icon: 'bi-airplane', title: 'Kenyans Preparing to Work Abroad', text: 'Build your financial safety net and pre-departure plan before you fly.' },
  { icon: 'bi-globe-americas', title: 'Kenyans in Saudi Arabia', text: 'Manage your salary, protect your earnings and invest back home.' },
  { icon: 'bi-buildings', title: 'Qatar, UAE, Oman, Bahrain & Kuwait', text: 'Practical financial systems for Gulf-based migrant workers.' },
  { icon: 'bi-people', title: 'African Migrant Workers', text: 'Across other countries — budget, save and build assets securely.' },
  { icon: 'bi-house-heart', title: 'Families Receiving Remittances', text: 'Align household spending and grow family wealth together.' },
  { icon: 'bi-briefcase', title: 'Returning Migrants', text: 'Plan a smooth return and transition into sustainable business.' }
];

const Home = () => {
  const { token, user } = useAuth();
  const [courses, setCourses] = useState(FALLBACK_COURSES);
  const [pricing, setPricing] = useState(FALLBACK_PRICING);

  useEffect(() => {
    let mounted = true;
    const loadPublicData = async () => {
      try {
        const [coursesRes, pricingRes] = await Promise.all([
          api.get('/public/courses'),
          api.get('/public/pricing')
        ]);
        if (!mounted) return;
        if (coursesRes.data?.courses?.length) setCourses(coursesRes.data.courses);
        if (pricingRes.data?.plans?.length) setPricing(pricingRes.data.plans);
      } catch (err) {
        // keep fallback
      }
    };
    loadPublicData();
    return () => { mounted = false; };
  }, []);

  const featuredPlanCode = 'six_month';
  const portalPath = user?.role === 'admin' ? '/admin' : '/student';
  const joinHref = token ? portalPath : '/register';

  const planCheckoutHref = (planCode) => {
    const target = planCode === 'individual_session'
      ? getCheckoutPath({ type: 'session' })
      : getCheckoutPath({ type: 'membership', plan: planCode });
    return token ? target : loginWithNext(target);
  };

  return (
    <>
      <section className="dwa-hero">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-10">
              <span className="dwa-eyebrow">
                <i className="bi bi-shield-check"></i>
                Financial Education Institution • Not a Recruitment or Travel Agency
              </span>

              <h1>YOUR JOURNEY ABROAD SHOULD BUILD MORE THAN JUST AN INCOME.</h1>

              <p className="lead-copy">
                At Wealth Financial Empowerment Academy, we equip migrant workers with the
                financial knowledge and practical skills to manage their
                earnings, build wealth and create a financially secure future.
              </p>

              <div className="d-flex flex-wrap gap-3">
                <Link to={joinHref} className="btn btn-dwa-gold">
                  <i className="bi bi-person-plus me-2"></i>
                  {token ? 'Open My Portal' : 'Join the Academy'}
                </Link>
                <Link to="/courses" className="btn btn-dwa-outline">
                  <i className="bi bi-journal-bookmark me-2"></i>Explore Our Courses
                </Link>
                <Link to="/membership" className="btn btn-dwa-outline">
                  <i className="bi bi-calendar-check me-2"></i>Register for Training
                </Link>
              </div>

              <div className="dwa-hero-meta">
                <div><div className="stat-value">7</div><div className="stat-label">Structured Courses</div></div>
                <div><div className="stat-value">100%</div><div className="stat-label">Practical & Actionable</div></div>
                <div><div className="stat-value">Gulf & Global</div><div className="stat-label">Built for Migrant Workers</div></div>
                <div><div className="stat-value">Paul Baraza</div><div className="stat-label">Founder & Educator</div></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="dwa-section dwa-section-alt">
        <div className="container">
          <div className="row mb-4">
            <div className="col-lg-8">
              <span className="section-kicker">Who We Serve</span>
              <h2 className="section-title">Built for migrants who want more than a paycheque</h2>
              <p className="section-subtitle">
                Whether you are preparing to travel, already working abroad, or planning your return home,
                our programmes meet you where you are.
              </p>
            </div>
          </div>
          <div className="row g-3">
            {TARGET_AUDIENCE.map((item) => (
              <div className="col-md-6 col-lg-4" key={item.title}>
                <div className="audience-item">
                  <span className="audience-icon"><i className={`bi ${item.icon}`}></i></span>
                  <div>
                    <div className="fw-bold" style={{ fontSize: '0.94rem', color: 'var(--dwa-navy)' }}>{item.title}</div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--dwa-muted)' }}>{item.text}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="dwa-section">
        <div className="container">
          <div className="row mb-4 align-items-end">
            <div className="col-lg-8">
              <span className="section-kicker">Our Curriculum</span>
              <h2 className="section-title">The Seven Courses</h2>
              <p className="section-subtitle">
                A complete financial education pathway — from pre-departure readiness to wealth preservation for your family.
              </p>
            </div>
            <div className="col-lg-4 text-lg-end mt-3 mt-lg-0">
              <Link to="/courses" className="btn btn-dwa-navy">
                View All Courses <i className="bi bi-arrow-right ms-1"></i>
              </Link>
            </div>
          </div>

          <div className="row g-4">
            {courses.map((course) => (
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
                    <div className="mt-3">
                      <Link to={`/courses/${course.slug}`} className="btn btn-dwa-navy btn-sm w-100 py-2">
                        Course Details
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="dwa-section dwa-section-navy">
        <div className="container">
          <div className="row g-5 align-items-center">
            <div className="col-lg-6">
              <span className="section-kicker">Flagship Programme</span>
              <h2 className="section-title">Diaspora Financial Readiness Programme</h2>
              <p className="section-subtitle mb-4">
                Our comprehensive flagship training combines live sessions, recorded lessons,
                practical worksheets and a supportive student community so you leave ready to
                manage real money with confidence.
              </p>
              <div className="d-flex flex-wrap gap-3">
                <Link
                  to={token ? getCheckoutPath({ type: 'membership', plan: 'six_month' }) : '/register'}
                  className="btn btn-dwa-gold"
                >
                  {token ? 'Pay & Join Programme' : 'Join the Programme'}
                </Link>
                <Link to="/membership" className="btn btn-dwa-outline">See Membership Options</Link>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="p-4 p-lg-5" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.14)', borderRadius: '16px' }}>
                <h5 className="text-white mb-3" style={{ fontWeight: 700 }}>What is included</h5>
                <div className="row g-2">
                  {FLAGSHIP_FEATURES.map((feat) => (
                    <div className="col-12" key={feat}>
                      <div className="d-flex align-items-start gap-2 py-1">
                        <i className="bi bi-check-circle-fill" style={{ color: 'var(--dwa-gold)', marginTop: 2 }}></i>
                        <span style={{ fontSize: '0.93rem', color: 'rgba(255,255,255,0.9)' }}>{feat}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="dwa-section dwa-section-alt">
        <div className="container">
          <div className="row mb-4">
            <div className="col-lg-8">
              <span className="section-kicker">Membership & Training</span>
              <h2 className="section-title">Choose how you want to learn</h2>
              <p className="section-subtitle">
                Start with a single training session or unlock full access with a monthly,
                six-month, or annual academy membership.
              </p>
            </div>
          </div>
          <div className="row g-4">
            {pricing.map((plan) => {
              const isFeatured = plan.planCode === featuredPlanCode;
              return (
                <div className="col-md-6 col-lg-3" key={plan.planCode}>
                  <div className={`pricing-card ${isFeatured ? 'featured' : ''}`}>
                    {isFeatured && (
                      <span className="course-code-badge flagship-badge align-self-start mb-2">Most Popular</span>
                    )}
                    <div className="fw-bold" style={{ color: 'var(--dwa-navy)', fontSize: '1rem' }}>{plan.name}</div>
                    <div className="pricing-amount">
                      {plan.currency || 'KES'} {Number(plan.price || 0).toLocaleString()}
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--dwa-muted)' }}>{plan.description}</div>
                    <ul className="pricing-features">
                      {(plan.features || []).map((f) => (
                        <li key={f}><i className="bi bi-check2"></i><span>{f}</span></li>
                      ))}
                    </ul>
                    <Link
                      to={planCheckoutHref(plan.planCode)}
                      className={`btn ${isFeatured ? 'btn-dwa-gold' : 'btn-dwa-navy'} w-100`}
                    >
                      {token ? 'Continue to Payment' : 'Get Started'}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="dwa-section">
        <div className="container">
          <div className="row g-5 align-items-center">
            <div className="col-lg-6">
              <span className="section-kicker">About the Founder</span>
              <h2 className="section-title">Led by Paul Baraza</h2>
              <p className="section-subtitle mb-3">
                Wealth Financial Empowerment Academy was founded by Paul Baraza to solve a real problem:
                too many hardworking migrants send money home without a clear plan for building
                lasting wealth.
              </p>
              <p className="section-subtitle mb-4">
                Our focus is purely financial education, personal development and entrepreneurship —
                giving you the frameworks, tools and accountability to turn income abroad into
                generational security.
              </p>
              <div className="trust-note mb-4">
                <strong>Important clarification:</strong> Wealth Financial Empowerment Academy is a financial
                education institution. We are <strong>not</strong> a recruitment agency,
                travel agency or investment company.
              </div>
              <Link to="/about" className="btn btn-dwa-navy">Learn More About Us</Link>
            </div>
            <div className="col-lg-6">
              <div className="p-4 p-lg-5 text-center" style={{ background: 'linear-gradient(135deg, #081c38 0%, #102a4c 100%)', borderRadius: '18px', color: '#fff' }}>
                <div className="dwa-brand-mark mx-auto mb-3" style={{ width: 64, height: 64, fontSize: '1.25rem' }}>WFEA</div>
                <h4 className="text-white mb-2">Earn Abroad. Build Wealth. Return Empowered.</h4>
                <p style={{ color: 'rgba(255,255,255,0.78)', fontSize: '0.95rem', lineHeight: 1.7 }}>
                  Join a growing community of migrant workers learning to manage earnings with
                  discipline, invest with clarity, and prepare for a prosperous return home.
                </p>
                <div className="d-flex justify-content-center flex-wrap gap-3 mt-4">
                  <Link to={joinHref} className="btn btn-dwa-gold">
                    {token ? 'Open My Portal' : 'Join the Academy'}
                  </Link>
                  <Link to="/contact" className="btn btn-dwa-outline">Contact Us</Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Home;
