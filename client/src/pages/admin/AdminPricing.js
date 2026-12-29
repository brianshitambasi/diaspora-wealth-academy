import React, { useEffect, useState } from 'react';
import api from '../../services/api';

const AdminPricing = () => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [drafts, setDrafts] = useState({});

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/pricing');
      const list = res.data?.plans || [];
      setPlans(list);
      const map = {};
      list.forEach((p) => {
        map[p.planCode] = {
          name: p.name,
          price: p.price,
          durationDays: p.durationDays,
          description: p.description || '',
          isActive: !!p.isActive
        };
      });
      setDrafts(map);
    } catch (e) {
      setError(e.response?.data?.message || 'Could not load pricing');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const flash = (m) => { setNotice(m); setTimeout(() => setNotice(''), 3000); };

  const updateDraft = (code, field, value) => {
    setDrafts((d) => ({ ...d, [code]: { ...d[code], [field]: value } }));
  };

  const save = async (code) => {
    setError('');
    try {
      const d = drafts[code];
      await api.put(`/admin/pricing/${code}`, {
        name: d.name,
        price: Number(d.price),
        durationDays: Number(d.durationDays),
        description: d.description,
        isActive: !!d.isActive
      });
      flash('Pricing updated.');
      await load();
    } catch (e) {
      setError(e.response?.data?.message || 'Could not update');
    }
  };

  const seedDefaults = async () => {
    try {
      await api.post('/admin/pricing/seed-defaults');
      flash('Default plans seeded.');
      await load();
    } catch (e) {
      setError(e.response?.data?.message || 'Could not seed defaults');
    }
  };

  if (loading) return <div className="text-muted py-5 text-center">Loading pricing…</div>;

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
        <h2 className="portal-title mb-0">Pricing</h2>
        <button className="btn btn-outline-secondary btn-sm" onClick={seedDefaults}>
          <i className="bi bi-arrow-repeat me-1"></i>Seed Default Plans
        </button>
      </div>

      {notice && <div className="alert alert-success py-2 small">{notice}</div>}
      {error && <div className="alert alert-danger py-2 small">{error}</div>}

      {plans.length === 0 ? (
        <div className="portal-card text-center py-5">
          <p className="text-muted">No pricing plans yet.</p>
          <button className="btn btn-dwa-gold btn-sm" onClick={seedDefaults}>Seed Default Plans</button>
        </div>
      ) : (
        <div className="row g-3">
          {plans.map((p) => {
            const d = drafts[p.planCode] || {};
            return (
              <div className="col-md-6" key={p.planCode}>
                <div className="portal-card h-100">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="course-code-badge">{p.planCode}</span>
                    <div className="form-check form-switch">
                      <input type="checkbox" className="form-check-input" checked={!!d.isActive}
                        onChange={(e) => updateDraft(p.planCode, 'isActive', e.target.checked)} />
                      <label className="form-check-label small">Active</label>
                    </div>
                  </div>

                  <div className="mb-2">
                    <label className="form-label">Name</label>
                    <input className="form-control form-control-sm" value={d.name || ''}
                      onChange={(e) => updateDraft(p.planCode, 'name', e.target.value)} />
                  </div>

                  <div className="row g-2">
                    <div className="col-6">
                      <label className="form-label">Price (KES)</label>
                      <input type="number" className="form-control form-control-sm" value={d.price ?? ''}
                        onChange={(e) => updateDraft(p.planCode, 'price', e.target.value)} />
                    </div>
                    <div className="col-6">
                      <label className="form-label">Duration (days)</label>
                      <input type="number" className="form-control form-control-sm" value={d.durationDays ?? ''}
                        onChange={(e) => updateDraft(p.planCode, 'durationDays', e.target.value)} />
                    </div>
                  </div>

                  <div className="mt-2">
                    <label className="form-label">Description</label>
                    <input className="form-control form-control-sm" value={d.description || ''}
                      onChange={(e) => updateDraft(p.planCode, 'description', e.target.value)} />
                  </div>

                  <div className="mt-3 text-end">
                    <button className="btn btn-dwa-navy btn-sm" onClick={() => save(p.planCode)}>Save Changes</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
};

export default AdminPricing;
