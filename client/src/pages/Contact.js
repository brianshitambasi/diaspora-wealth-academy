import React, { useState } from 'react';
import api from '../services/api';

const Contact = () => {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [status, setStatus] = useState({ state: 'idle', message: '' });

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ state: 'sending', message: '' });
    try {
      const res = await api.post('/public/contact', form);
      setStatus({
        state: 'success',
        message: res.data?.message || 'Thank you — your message has been received.'
      });
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      const msg = err.response?.data?.message || 'Could not send message. Please try again.';
      setStatus({ state: 'error', message: msg });
    }
  };

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="section-kicker">Contact Us</span>
          <h1>Let's talk about your financial journey</h1>
          <p>
            Questions about courses, membership, training sessions or partnerships?
            Send us a message and we will get back to you.
          </p>
        </div>
      </section>

      <section className="dwa-section">
        <div className="container">
          <div className="row g-4">
            <div className="col-lg-7">
              <div className="dwa-card">
                <h4 style={{ color: 'var(--dwa-navy)' }}>Send a message</h4>
                {status.state === 'success' && (
                  <div className="alert alert-success py-2">{status.message}</div>
                )}
                {status.state === 'error' && (
                  <div className="alert alert-danger py-2">{status.message}</div>
                )}
                <form onSubmit={handleSubmit}>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label">Full name *</label>
                      <input
                        type="text" name="name" className="form-control" required
                        value={form.name} onChange={handleChange}
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Email *</label>
                      <input
                        type="email" name="email" className="form-control" required
                        value={form.email} onChange={handleChange}
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Phone / WhatsApp</label>
                      <input
                        type="text" name="phone" className="form-control"
                        value={form.phone} onChange={handleChange}
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Subject</label>
                      <input
                        type="text" name="subject" className="form-control"
                        value={form.subject} onChange={handleChange}
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label">Message *</label>
                      <textarea
                        name="message" rows="5" className="form-control" required
                        value={form.message} onChange={handleChange}
                      ></textarea>
                    </div>
                    <div className="col-12">
                      <button
                        type="submit"
                        className="btn btn-dwa-gold"
                        disabled={status.state === 'sending'}
                      >
                        {status.state === 'sending' ? 'Sending…' : 'Send Message'}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>

            <div className="col-lg-5">
              <div className="dwa-card mb-3">
                <h5 style={{ color: 'var(--dwa-navy)' }}>Academy information</h5>
                <p className="small text-muted mb-2">
                  <i className="bi bi-person me-2"></i>Founder: <strong>Paul Baraza</strong>
                </p>
                <p className="small text-muted mb-2">
                  <i className="bi bi-envelope me-2"></i>Email: <strong>admin@diasporawealthacademy.com</strong>
                </p>
                <p className="small text-muted mb-2">
                  <i className="bi bi-geo-alt me-2"></i>Serving Kenyans & African migrant workers worldwide
                </p>
                <p className="small text-muted mb-0">
                  <i className="bi bi-clock me-2"></i>Response time: within 24–48 hours
                </p>
              </div>

              <div className="trust-note">
                <strong>Please note:</strong> Wealth Financial Empowerment Academy is a financial
                education institution. We do not offer job placement, visas, travel
                bookings, or investment schemes.
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Contact;
