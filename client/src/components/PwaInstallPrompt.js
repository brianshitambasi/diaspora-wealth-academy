import React, { useEffect, useState } from 'react';

const DISMISS_KEY = 'dwa_pwa_prompt_dismissed';

const PwaInstallPrompt = () => {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [visible, setVisible] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [showIosHelp, setShowIosHelp] = useState(false);

  useEffect(() => {
    if (localStorage.getItem(DISMISS_KEY) === '1') return;

    const ua = window.navigator.userAgent || '';
    const ios = /iPad|iPhone|iPod/.test(ua) && !window.MSStream;
    setIsIos(ios);

    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;
    if (standalone) return;

    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setVisible(true);
    };

    window.addEventListener('beforeinstallprompt', handler);

    // On iOS Safari, beforeinstallprompt isn't supported — show manual tip
    if (ios) setVisible(true);

    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, '1');
    setVisible(false);
    setShowIosHelp(false);
  };

  const handleInstall = async () => {
    if (isIos) {
      setShowIosHelp(true);
      return;
    }
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setVisible(false);
    }
    setDeferredPrompt(null);
  };

  if (!visible) return null;

  return (
    <div className="pwa-install-banner" role="dialog" aria-label="Install app">
      <div className="pwa-install-inner">
        <div className="pwa-install-icon">WFEA</div>
        <div className="pwa-install-text">
          <div className="fw-bold" style={{ fontSize: '0.9rem', color: '#081c38' }}>
            Install Wealth Financial Empowerment Academy
          </div>
          <div className="text-muted" style={{ fontSize: '0.78rem' }}>
            {isIos
              ? 'Add to Home Screen for quick access like an app.'
              : 'Install the academy app on your device for quick access.'}
          </div>
        </div>
        <div className="pwa-install-actions">
          <button className="btn btn-dwa-gold btn-sm px-3" onClick={handleInstall}>
            {isIos ? 'How to install' : 'Install App'}
          </button>
          <button className="btn btn-sm btn-link text-muted text-decoration-none" onClick={dismiss}>
            Not now
          </button>
        </div>
      </div>

      {showIosHelp && (
        <div className="pwa-ios-help">
          <strong>On iPhone / iPad Safari:</strong> tap the <i className="bi bi-box-arrow-up"></i>{' '}
          Share button at the bottom, then choose <strong>Add to Home Screen</strong>.
          <button className="btn btn-sm btn-link p-0 ms-2" onClick={() => setShowIosHelp(false)}>Close</button>
        </div>
      )}
    </div>
  );
};

export default PwaInstallPrompt;
