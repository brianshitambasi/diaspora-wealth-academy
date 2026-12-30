import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { FALLBACK_PRICING } from '../data/fallbackData';
import { useAuth } from '../context/AuthContext';
import { getCheckoutPath, loginWithNext } from '../utils/authNav';

const Membership = () => {
  const { token, user } = useAuth();
  const [plans, setPlans] = useState(FALLBACK_PRICING);
  const portalPath = user?.role === 'admin' ? '/admin' : '/student';

  useEffect(() => {
    let mounted = true;
    api.get('/public/pricing')
      .then((res) => {
        if (mounted && res.data?.plans?.length) setPlans(res.data.plans);
      })
      .catch(() => {});
    return () => { mounted = false; };
  }, []);

  const planHref = (plan) => {
    const target = plan.planCode === 'individual_session'
      ? getCheckoutPath({ type: 'session' })
      : getCheckoutPath({ type: 'membership', plan: plan.planCode });
    return token ? target : loginWithNext(target);
  };

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="section-kicker">Membership & Registration</span>
          <h1>Invest in your financial future</h1>
          <p>
            Choose a single training session or unlock full academy access with a
            monthly, six-month or annual membership. Pay securely with M-Pesa.
          </p>
        </div>
      </section>

      <section className="dwa-section">
        <div className="container">
          <div className="row g-4">
            {plans.map((plan) => (
              <div className="col-md-6 col-lg-3" key={plan.planCode}>
                <div className={`pricing-card ${plan.planCode === 'six_month' ? 'featured' : ''}`}>
                  {plan.planCode === 'six_month' && (
                    <span className="course-code-badge flagship-badge align-self-start mb-2">
                      Best Value
                    </span>
                  )}
                  <div className="fw-bold" style={{ color: 'var(--dwa-navy)', fontSize: '1rem' }}>
                    {plan.name}
                  </div>
                  <div className="pricing-amount">
                    {plan.currency || 'KES'} {Number(plan.price || 0).toLocaleString()}
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--dwa-muted)' }}>
                    {plan.description}
                  </div>
                  <ul className="pricing-features">
                    {(plan.features || []).map((f) => (
                      <li key={f}><i className="bi bi-check2"></i><span>{f}</span></li>
                    ))}
                  </ul>
                  <Link
                    to={planHref(plan)}
                    className={`btn ${plan.planCode === 'six_month' ? 'btn-dwa-gold' : 'btn-dwa-navy'} w-100`}
                  >
                    {token ? 'Continue to Payment' : 'Register for Training'}
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="row g-4 mt-4">
            <div className="col-lg-7">
              <div className="dwa-card">
                <h4 style={{ color: 'var(--dwa-navy)' }}>How payment & enrollment works</h4>
                <ol className="mb-0" style={{ lineHeight: 1.9, color: 'var(--dwa-muted)' }}>
                  <li>Create your student account (or log in if you already have one).</li>
                  <li>From your student portal, choose a course or membership plan.</li>
                  <li>Enter your M-Pesa phone number — an STK Push appears on your phone.</li>
                  <li>Enter your M-Pesa PIN to complete payment.</li>
                  <li>Access is unlocked automatically once payment is confirmed.</li>
                </ol>
              </div>
            </div>
            <div className="col-lg-5">
              <div className="dwa-card">
                <h4 style={{ color: 'var(--dwa-navy)' }}>
                  {token ? 'You are already logged in' : 'Ready to start?'}
                </h4>
                <p className="section-subtitle mb-3" style={{ maxWidth: '100%' }}>
                  {token
                    ? 'Pick any plan above to continue straight to M-Pesa checkout — no need to create another account.'
                    : 'Register as a student to access the portal, pay via M-Pesa and start learning immediately.'}
                </p>
                <div className="d-flex flex-column gap-2">
                  {token ? (
                    <>
                      <Link to="/student/checkout" className="btn btn-dwa-gold">Go to Checkout</Link>
                      <Link to={portalPath} className="btn btn-dwa-navy">Open My Portal</Link>
                    </>
                  ) : (
                    <>
                      <Link to="/register" className="btn btn-dwa-gold">Create Student Account</Link>
                      <Link to="/login" className="btn btn-dwa-navy">I already have an account</Link>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Membership;
