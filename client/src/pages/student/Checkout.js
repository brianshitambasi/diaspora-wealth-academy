import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../../services/api';

const Checkout = () => {
  const [searchParams] = useSearchParams();
  const qType = searchParams.get('type') || 'membership';
  const qPlan = searchParams.get('plan') || '';
  const qCourseId = searchParams.get('courseId') || '';

  const [plans, setPlans] = useState([]);
  const [courses, setCourses] = useState([]);
  const [payments, setPayments] = useState([]);
  const [itemType, setItemType] = useState(() => {
    if (qType === 'course') return 'course';
    if (qType === 'session' || qPlan === 'individual_session') return 'session';
    return 'membership';
  });
  const [planCode, setPlanCode] = useState(() =>
    ['monthly', 'six_month', 'annual'].includes(qPlan) ? qPlan : 'monthly'
  );
  const [courseId, setCourseId] = useState(qCourseId);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [polling, setPolling] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      const [pRes, cRes, payRes] = await Promise.all([
        api.get('/public/pricing'),
        api.get('/public/courses'),
        api.get('/payments')
      ]);
      const fetchedPlans = pRes.data?.plans || [];
      const fetchedCourses = cRes.data?.courses || [];
      setPlans(fetchedPlans);
      setCourses(fetchedCourses);
      setPayments(payRes.data?.payments || []);

      const membershipPlans = fetchedPlans.filter((p) =>
        ['monthly', 'six_month', 'annual'].includes(p.planCode)
      );
      setPlanCode((prev) => {
        if (membershipPlans.some((p) => p.planCode === prev)) return prev;
        return membershipPlans[0]?.planCode || prev;
      });
    } catch (err) {
      // ignore load error
    }
  };

  useEffect(() => { loadData(); /* eslint-disable-next-line */ }, []);

  const pollStatus = (checkoutRequestId) => {
    setPolling(true);
    let attempts = 0;
    const timer = setInterval(async () => {
      attempts += 1;
      try {
        const res = await api.get(`/payments/status/${checkoutRequestId}`);
        const st = res.data?.payment?.status;
        if (st === 'success') {
          clearInterval(timer);
          setPolling(false);
          setStatusMsg('Payment confirmed! Your access has been activated.');
          loadData();
        } else if (st === 'failed' || st === 'cancelled') {
          clearInterval(timer);
          setPolling(false);
          setError(res.data?.payment?.failureReason || `Payment ${st}`);
        } else if (attempts > 20) {
          clearInterval(timer);
          setPolling(false);
          setStatusMsg('Payment is still pending. Check your phone or refresh in a moment.');
        }
      } catch (e) {
        // keep polling
      }
    }, 3000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setStatusMsg('');
    setSubmitting(true);
    try {
      const payload = { itemType, phoneNumber };
      if (itemType === 'membership') payload.planCode = planCode;
      if (itemType === 'course') payload.courseId = courseId;
      const res = await api.post('/payments/initiate', payload);
      setStatusMsg(
        res.data?.mockMode
          ? 'Mock STK Push initiated. Complete it via simulate script or wait.'
          : 'STK Push sent. Enter your M-Pesa PIN on your phone to complete payment.'
      );
      if (res.data?.checkoutRequestId) {
        pollStatus(res.data.checkoutRequestId);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not initiate payment');
    } finally {
      setSubmitting(false);
    }
  };

  const selectedPlan = plans.find((p) => p.planCode === planCode);
  const selectedCourse = courses.find((c) => c._id === courseId);
  const sessionPlan = plans.find((p) => p.planCode === 'individual_session');

  return (
    <>
      <h2 className="portal-title mb-3">Fees & Checkout</h2>
      <div className="row g-4">
        <div className="col-lg-6">
          <div className="portal-card">
            <h5 className="mb-3">Pay via M-Pesa</h5>
            {error && <div className="alert alert-danger py-2 small">{error}</div>}
            {statusMsg && (
              <div className="alert alert-info py-2 small">
                {statusMsg}{polling ? ' (checking status…)' : ''}
                {statusMsg.includes('confirmed') && (
                  <div className="mt-2 d-flex flex-wrap gap-2">
                    <Link to="/student/courses" className="btn btn-sm btn-dwa-navy">Go to My Courses</Link>
                    <Link to="/student" className="btn btn-sm btn-outline-secondary">Go to Dashboard</Link>
                  </div>
                )}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label">What are you paying for?</label>
                <select className="form-select" value={itemType} onChange={(e) => setItemType(e.target.value)}>
                  <option value="membership">Academy Membership</option>
                  <option value="course">Single Course</option>
                  <option value="session">Individual Training Session (KES 850)</option>
                </select>
              </div>

              {itemType === 'membership' && (
                <div className="mb-3">
                  <label className="form-label">Choose membership plan</label>
                  <select className="form-select" value={planCode} onChange={(e) => setPlanCode(e.target.value)}>
                    {plans.filter((p) => ['monthly','six_month','annual'].includes(p.planCode)).map((p) => (
                      <option key={p.planCode} value={p.planCode}>
                        {p.name} — {p.currency || 'KES'} {Number(p.price).toLocaleString()}
                      </option>
                    ))}
                  </select>
                  {selectedPlan && (
                    <div className="form-text">
                      {selectedPlan.name}: {selectedPlan.currency || 'KES'} {Number(selectedPlan.price).toLocaleString()}
                    </div>
                  )}
                </div>
              )}

              {itemType === 'course' && (
                <div className="mb-3">
                  <label className="form-label">Choose course</label>
                  <select className="form-select" value={courseId} onChange={(e) => setCourseId(e.target.value)} required>
                    <option value="">Select a course…</option>
                    {courses.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.code} — {c.title} ({c.currency || 'KES'} {Number(c.price).toLocaleString()})
                      </option>
                    ))}
                  </select>
                  {selectedCourse && (
                    <div className="form-text">
                      Selected: {selectedCourse.code} — {selectedCourse.title}
                    </div>
                  )}
                </div>
              )}

              {itemType === 'session' && (
                <div className="alert alert-light border small mb-3">
                  <strong>Individual Training Session</strong>
                  {sessionPlan
                    ? ` — ${sessionPlan.currency || 'KES'} ${Number(sessionPlan.price).toLocaleString()}`
                    : ' — KES 850'}
                  . One live training session with recording and Q&A access.
                </div>
              )}

              <div className="mb-3">
                <label className="form-label">M-Pesa phone number</label>
                <input
                  className="form-control"
                  placeholder="e.g. 254708374149 or 0712345678"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  required
                />
                <div className="form-text">You will receive an STK Push prompt on this number.</div>
              </div>

              <button className="btn btn-dwa-gold w-100" disabled={submitting || polling}>
                {submitting ? 'Sending STK Push…' : polling ? 'Waiting for confirmation…' : 'Pay with M-Pesa'}
              </button>
            </form>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="portal-card">
            <h5 className="mb-3">My Payment History</h5>
            {payments.length === 0 ? (
              <p className="text-muted small mb-0">No payments yet.</p>
            ) : (
              <div className="table-responsive">
                <table className="table table-sm align-middle mb-0">
                  <thead>
                    <tr className="small text-muted">
                      <th>Date</th>
                      <th>Item</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map((p) => (
                      <tr key={p._id} className="small">
                        <td>{new Date(p.createdAt).toLocaleDateString()}</td>
                        <td>{p.itemType}{p.planCode ? ` (${p.planCode})` : p.course ? ` (${p.course.code})` : ''}</td>
                        <td>{p.currency} {Number(p.amount).toLocaleString()}</td>
                        <td>
                          <span className={`badge ${p.status === 'success' ? 'bg-success' : p.status === 'failed' ? 'bg-danger' : p.status === 'cancelled' ? 'bg-secondary' : 'bg-warning text-dark'}`}>
                            {p.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Checkout;
