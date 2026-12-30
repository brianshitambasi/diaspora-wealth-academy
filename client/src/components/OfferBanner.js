import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getCheckoutPath, loginWithNext } from '../utils/authNav';

const pad = (n) => String(n).padStart(2, '0');

const formatRemaining = (ms) => {
  if (ms <= 0) return null;
  const totalSec = Math.floor(ms / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return { days, hours, mins, secs };
};

const OfferBanner = () => {
  const { token } = useAuth();
  const [offers, setOffers] = useState([]);
  const [now, setNow] = useState(() => Date.now());

  // Fetch active offers once
  useEffect(() => {
    let mounted = true;
    api.get('/public/offers')
      .then((res) => {
        if (mounted) setOffers(res.data?.offers || []);
      })
      .catch(() => {});
    return () => { mounted = false; };
  }, []);

  // Tick every second for the countdown
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Filter out expired offers in real-time
  const activeOffers = useMemo(() => {
    return offers
      .filter((o) => {
        if (!o.isActive) return false;
        if (!o.validUntil) return true;
        return new Date(o.validUntil).getTime() > now;
      })
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  }, [offers, now]);

  if (activeOffers.length === 0) return null;

  const offer = activeOffers[0];
  const course = offer.course || null;
  const originalPrice =
    Number(offer.originalPrice) ||
    (course ? Number(course.price) : 0);
  const offerPrice =
    Number(offer.offerPrice) ||
    (course ? Number(course.offerPrice) : 0);

  let ctaHref = '/courses';
  let viewHref = '/courses';
  let ctaLabel = 'Claim Offer';

  if (offer.targetType === 'course' && course) {
    const checkoutTarget = getCheckoutPath({ type: 'course', courseId: course._id });
    ctaHref = token ? checkoutTarget : loginWithNext(checkoutTarget);
    viewHref = `/courses/${course.slug || ''}`;
    ctaLabel = token ? 'Enroll at Offer Price' : 'Login to Claim Offer';
  } else if (offer.planCode) {
    const type = offer.planCode === 'individual_session' ? 'session' : 'membership';
    const checkoutTarget = getCheckoutPath({ type, plan: offer.planCode });
    ctaHref = token ? checkoutTarget : loginWithNext(checkoutTarget);
    viewHref = '/membership';
    ctaLabel = token ? 'Get Offer Price' : 'Login to Claim Offer';
  } else {
    ctaHref = '/membership';
    viewHref = '/courses';
  }

  const remaining = offer.validUntil
    ? formatRemaining(new Date(offer.validUntil).getTime() - now)
    : null;

  return (
    <div className="offer-banner-strip" role="region" aria-label="Current promotion">
      <div className="container">
        <div className="offer-banner-inner">
          <div className="offer-banner-left">
            <span className="offer-banner-badge">
              <i className="bi bi-fire me-1"></i>
              {offer.badge || 'Limited Offer'}
            </span>
            <div className="offer-banner-text">
              <div className="offer-banner-title">{offer.title}</div>
              {offer.description && (
                <div className="offer-banner-desc">{offer.description}</div>
              )}
            </div>
          </div>

          <div className="offer-banner-right">
            {offerPrice > 0 && (
              <div className="offer-banner-price">
                {originalPrice > offerPrice && (
                  <span className="offer-banner-old">
                    KES {originalPrice.toLocaleString()}
                  </span>
                )}
                <span className="offer-banner-new">
                  KES {offerPrice.toLocaleString()}
                </span>
              </div>
            )}

            {remaining && (
              <div className="offer-banner-timer" aria-live="polite">
                <span className="offer-timer-label">Ends in</span>
                <span className="offer-timer-box">{remaining.days}d</span>
                <span className="offer-timer-box">{pad(remaining.hours)}h</span>
                <span className="offer-timer-box">{pad(remaining.mins)}m</span>
                <span className="offer-timer-box">{pad(remaining.secs)}s</span>
              </div>
            )}

            <div className="offer-banner-actions">
              <Link to={ctaHref} className="btn btn-dwa-gold btn-sm offer-banner-cta">
                {ctaLabel}
              </Link>
              <Link to={viewHref} className="offer-banner-link d-none d-lg-inline-flex">
                View details
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OfferBanner;
