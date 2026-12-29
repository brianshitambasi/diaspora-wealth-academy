import React, { useEffect, useState } from 'react';
import api from '../../services/api';

const AdminPayments = () => {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [filters, setFilters] = useState({ status: '', itemType: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const params = { limit: 50 };
      if (filters.status) params.status = filters.status;
      if (filters.itemType) params.itemType = filters.itemType;
      const res = await api.get('/admin/payments', { params });
      setItems(res.data?.payments || []);
      setTotal(res.data?.total || 0);
    } catch (e) {
      setError(e.response?.data?.message || 'Could not load payments');
    } finally {
      setLoading(false);
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, [filters.status, filters.itemType]);

  return (
    <>
      <h2 className="portal-title mb-3">Payments</h2>
      {error && <div className="alert alert-danger py-2 small">{error}</div>}

      <div className="portal-card mb-3">
        <div className="row g-2 align-items-end">
          <div className="col-md-4">
            <label className="form-label">Status</label>
            <select className="form-select" value={filters.status}
              onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}>
              <option value="">All</option>
              <option value="success">success</option>
              <option value="pending">pending</option>
              <option value="failed">failed</option>
              <option value="cancelled">cancelled</option>
            </select>
          </div>
          <div className="col-md-4">
            <label className="form-label">Item type</label>
            <select className="form-select" value={filters.itemType}
              onChange={(e) => setFilters((f) => ({ ...f, itemType: e.target.value }))}>
              <option value="">All</option>
              <option value="course">course</option>
              <option value="membership">membership</option>
              <option value="session">session</option>
            </select>
          </div>
          <div className="col-md-4 text-md-end text-muted small">
            {total} payment(s) found
          </div>
        </div>
      </div>

      <div className="portal-card">
        {loading ? (
          <div className="text-muted text-center py-4">Loading…</div>
        ) : items.length === 0 ? (
          <div className="text-muted text-center py-4">No payments found.</div>
        ) : (
          <div className="table-responsive">
            <table className="table table-sm align-middle mb-0">
              <thead>
                <tr className="small text-muted">
                  <th>Date</th><th>User</th><th>Item</th><th>Amount</th>
                  <th>Receipt</th><th>Status</th>
                </tr>
              </thead>
              <tbody>
                {items.map((p) => (
                  <tr key={p._id} className="small">
                    <td>{new Date(p.createdAt).toLocaleString()}</td>
                    <td>{p.user?.name}<div className="text-muted" style={{ fontSize: '0.72rem' }}>{p.user?.email}</div></td>
                    <td>{p.itemType}{p.planCode ? ` (${p.planCode})` : p.course ? ` (${p.course.code})` : ''}</td>
                    <td>{p.currency} {Number(p.amount).toLocaleString()}</td>
                    <td><code>{p.mpesaReceiptNumber || '—'}</code></td>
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
    </>
  );
};

export default AdminPayments;
