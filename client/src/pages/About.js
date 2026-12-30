import React from 'react';
import { Link } from 'react-router-dom';

const About = () => (
  <>
    <section className="page-hero">
      <div className="container">
        <span className="section-kicker">About Us</span>
        <h1>Financial education built for the diaspora</h1>
        <p>
          Wealth Financial Empowerment Academy exists to help migrant workers turn income abroad
          into lasting wealth, security and opportunity back home.
        </p>
      </div>
    </section>

    <section className="dwa-section">
      <div className="container">
        <div className="row g-5 align-items-center">
          <div className="col-lg-7">
            <span className="section-kicker">Our Mission</span>
            <h2 className="section-title">Earn Abroad. Build Wealth. Return Empowered.</h2>
            <p className="section-subtitle mb-3">
              Millions of Kenyans and other African workers leave home every year to work
              abroad. Many earn a decent income — yet return home with little to show for it.
              Wealth Financial Empowerment Academy was founded to change that story.
            </p>
            <p className="section-subtitle mb-3">
              We teach practical money management, banking, investing, entrepreneurship and
              family financial planning — designed specifically for migrant workers in Saudi
              Arabia, Qatar, UAE, Oman, Bahrain, Kuwait and beyond.
            </p>
            <p className="section-subtitle mb-4">
              Whether you are preparing to travel, already working abroad, or planning your
              return home, our courses and live programmes give you a clear roadmap.
            </p>
            <div className="d-flex flex-wrap gap-3">
              <Link to="/courses" className="btn btn-dwa-navy">Explore Courses</Link>
              <Link to="/register" className="btn btn-dwa-gold">Join the Academy</Link>
            </div>
          </div>
          <div className="col-lg-5">
            <div className="p-4 p-lg-5" style={{ background: 'linear-gradient(135deg, #081c38 0%, #102a4c 100%)', borderRadius: 18, color: '#fff' }}>
              <div className="dwa-brand-mark mb-3">WFEA</div>
              <h4 className="text-white mb-3">What we stand for</h4>
              {[
                'Financial intelligence over quick fixes',
                'Practical tools you can apply immediately',
                'Trust and professionalism to international standards',
                'Personal development and entrepreneurship',
                'Family wealth preservation across generations'
              ].map((item) => (
                <div className="d-flex align-items-start gap-2 py-1" key={item}>
                  <i className="bi bi-check-circle-fill" style={{ color: 'var(--dwa-gold)', marginTop: 2 }}></i>
                  <span style={{ fontSize: '0.93rem', color: 'rgba(255,255,255,0.9)' }}>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>

    <section className="dwa-section dwa-section-alt">
      <div className="container">
        <div className="row g-4">
          <div className="col-lg-8">
            <span className="section-kicker">Important Clarification</span>
            <h2 className="section-title">We are an education institution — nothing else</h2>
            <div className="trust-note mb-3">
              <strong>Wealth Financial Empowerment Academy is a financial education institution.</strong>{' '}
              We are <strong>not</strong> a recruitment agency, travel agency, or investment
              company. We do not promise jobs abroad, visas, or investment returns. Our role
              is purely to educate, equip and empower.
            </div>
          </div>
        </div>
      </div>
    </section>

    <section className="dwa-section">
      <div className="container">
        <div className="row g-5 align-items-center">
          <div className="col-lg-6">
            <span className="section-kicker">Founder</span>
            <h2 className="section-title">Paul Baraza</h2>
            <p className="section-subtitle mb-3">
              Paul Baraza founded Wealth Financial Empowerment Academy after witnessing firsthand how
              hardworking migrants struggle to convert overseas income into lasting wealth.
            </p>
            <p className="section-subtitle mb-4">
              His vision is a generation of migrant workers who return home financially
              independent, with businesses, investments and families aligned around shared
              goals.
            </p>
            <Link to="/contact" className="btn btn-dwa-navy">Get in Touch</Link>
          </div>
          <div className="col-lg-6">
            <div className="dwa-card">
              <h5 style={{ color: 'var(--dwa-navy)' }}>Who this academy serves</h5>
              <ul className="mb-0" style={{ lineHeight: 1.9, color: 'var(--dwa-muted)' }}>
                <li>Kenyans preparing to work abroad</li>
                <li>Kenyans already working in Saudi Arabia</li>
                <li>Workers in Qatar, UAE, Oman, Bahrain and Kuwait</li>
                <li>African migrant workers in other countries</li>
                <li>Families receiving money from relatives abroad</li>
                <li>Returning migrants interested in entrepreneurship</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  </>
);

export default About;
