import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../services/api';

const VerifyCertificate = () => {
  const { verificationCode } = useParams();
  const [state, setState] = useState({ loading: true, valid: false, certificate: null, error: '' });

  useEffect(() => {
    let mounted = true;
    api.get(`/certificates/verify/${verificationCode}`)
      .then((res) => {
        if (mounted) {
          setState({ loading: false, valid: true, certificate: res.data.certificate, error: '' });
        }
      })
      .catch((err) => {
        if (mounted) {
          setState({
            loading: false,
            valid: false,
            certificate: null,
            error: err.response?.data?.message || 'Certificate could not be verified'
          });
        }
      });
    return () => { mounted = false; };
  }, [verificationCode]);

  return (
    <div className="container stub-page">
      <div className="row justify-content-center">
        <div className="col-lg-6">
          <div className="portal-card text-center">
            <span className="section-kicker">Certificate Verification</span>
            {state.loading && <p className="text-muted mt-2">Checking certificate…</p>}
            {!state.loading && state.valid && state.certificate && (
              <>
                <i className="bi bi-patch-check-fill display-4 text-success"></i>
                <h3 className="mt-2 mb-1">Certificate Valid</h3>
                <p className="text-muted small">This certificate was issued by Wealth Financial Empowerment Academy.</p>
                <div className="text-start bg-light p-3 rounded mt-3">
                  <div className="mb-2"><strong>Student:</strong> {state.certificate.studentName}</div>
                  <div className="mb-2"><strong>Course:</strong> {state.certificate.courseTitle}</div>
                  <div className="mb-2"><strong>Certificate #:</strong> <code>{state.certificate.certificateNumber}</code></div>
                  <div><strong>Issued:</strong> {new Date(state.certificate.issuedAt).toLocaleDateString()}</div>
                </div>
              </>
            )}
            {!state.loading && !state.valid && (
              <>
                <i className="bi bi-x-octagon-fill display-4 text-danger"></i>
                <h3 className="mt-2 mb-1">Certificate Not Found</h3>
                <p className="text-muted">{state.error}</p>
              </>
            )}
            <Link to="/" className="btn btn-dwa-navy btn-sm mt-3">Back to Home</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerifyCertificate;
