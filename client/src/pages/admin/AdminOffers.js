import React, { useEffect, useState } from 'react';
import api from '../../services/api';

const empty = { title:'', description:'', badge:'Limited Offer', targetType:'general', course:'', planCode:'', originalPrice:'', offerPrice:'', validUntil:'', isActive:true, order:0 };

const AdminOffers = () => {
  const [offers, setOffers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const [oRes, cRes] = await Promise.all([api.get('/admin/offers'), api.get('/admin/courses')]);
      setOffers(oRes.data?.offers || []);
      setCourses(cRes.data?.courses || []);
    } catch(e){ setError(e.response?.data?.message || 'Could not load offers'); }
    finally { setLoading(false); }
  };
  useEffect(()=>{ load(); }, []);

  const flash = (m)=>{ setNotice(m); setTimeout(()=>setNotice(''),3000); };
  const change = (e)=>{ const {name,value,type,checked}=e.target; setForm(f=>({...f,[name]:type==='checkbox'?checked:value})); };

  const submit = async (e) => {
    e.preventDefault(); setError('');
    try {
      const payload = { ...form, originalPrice:Number(form.originalPrice)||0, offerPrice:Number(form.offerPrice)||0, order:Number(form.order)||0 };
      if (!payload.course) delete payload.course;
      if (!payload.planCode) payload.planCode = null;
      if (!payload.validUntil) delete payload.validUntil;
      if (editingId) await api.put(`/admin/offers/${editingId}`, payload);
      else await api.post('/admin/offers', payload);
      setForm(empty); setEditingId(''); await load(); flash('Saved.');
    } catch(err){ setError(err.response?.data?.message || 'Save failed'); }
  };

  const edit = (o) => {
    setEditingId(o._id);
    setForm({
      title:o.title, description:o.description||'', badge:o.badge||'Limited Offer', targetType:o.targetType||'general',
      course:o.course?._id||'', planCode:o.planCode||'', originalPrice:o.originalPrice||'', offerPrice:o.offerPrice||'',
      validUntil:o.validUntil?new Date(o.validUntil).toISOString().slice(0,16):'', isActive:!!o.isActive, order:o.order||0
    });
  };
  const del = async (o)=>{ if(!window.confirm(`Delete "${o.title}"?`)) return; await api.delete(`/admin/offers/${o._id}`); await load(); };
  const toggle = async (o)=>{ await api.patch(`/admin/offers/${o._id}/toggle`); await load(); };

  return (
    <>
      <h2 className="portal-title mb-3">Offers & Course Sales</h2>
      {notice && <div className="alert alert-success py-2 small">{notice}</div>}
      {error && <div className="alert alert-danger py-2 small">{error}</div>}

      <div className="portal-card mb-3">
        <h5 className="mb-3">{editingId ? 'Edit Offer Card' : 'Add Offer Card'}</h5>
        <form onSubmit={submit}>
          <div className="row g-3">
            <div className="col-md-6"><label className="form-label">Offer Title *</label><input name="title" className="form-control" value={form.title} onChange={change} required /></div>
            <div className="col-md-3"><label className="form-label">Badge</label><input name="badge" className="form-control" value={form.badge} onChange={change} /></div>
            <div className="col-md-3"><label className="form-label">Target</label>
              <select name="targetType" className="form-select" value={form.targetType} onChange={change}>
                <option value="general">General promo</option><option value="course">Specific course</option><option value="membership">Membership plan</option>
              </select>
            </div>
            {form.targetType==='course' && (
              <div className="col-md-6"><label className="form-label">Course</label>
                <select name="course" className="form-select" value={form.course} onChange={change} required>
                  <option value="">— Choose course —</option>
                  {courses.map(c=><option key={c._id} value={c._id}>{c.code} — {c.title}</option>)}
                </select>
              </div>
            )}
            {form.targetType==='membership' && (
              <div className="col-md-6"><label className="form-label">Plan</label>
                <select name="planCode" className="form-select" value={form.planCode} onChange={change}>
                  <option value="">— Choose plan —</option>
                  <option value="individual_session">Individual Session</option>
                  <option value="monthly">Monthly</option>
                  <option value="six_month">Six-Month</option>
                </select>
              </div>
            )}
            <div className="col-md-3"><label className="form-label">Original Price (KES)</label><input type="number" name="originalPrice" className="form-control" value={form.originalPrice} onChange={change} /></div>
            <div className="col-md-3"><label className="form-label">Offer Price (KES)</label><input type="number" name="offerPrice" className="form-control" value={form.offerPrice} onChange={change} /></div>
            <div className="col-md-3"><label className="form-label">Valid Until</label><input type="datetime-local" name="validUntil" className="form-control" value={form.validUntil} onChange={change} /></div>
            <div className="col-md-3"><label className="form-label">Order</label><input type="number" name="order" className="form-control" value={form.order} onChange={change} /></div>
            <div className="col-12"><label className="form-label">Description</label><textarea name="description" rows="2" className="form-control" value={form.description} onChange={change}></textarea></div>
            <div className="col-md-4 d-flex align-items-end"><div className="form-check"><input type="checkbox" id="oa" name="isActive" className="form-check-input" checked={form.isActive} onChange={change}/><label htmlFor="oa" className="form-check-label">Active</label></div></div>
            <div className="col-12"><button className="btn btn-dwa-gold me-2">{editingId?'Save Changes':'Add Offer Card'}</button>{editingId && <button type="button" className="btn btn-outline-secondary" onClick={()=>{setEditingId('');setForm(empty);}}>Cancel</button>}</div>
          </div>
        </form>
      </div>

      <div className="portal-card">
        {loading ? <div className="text-muted text-center py-4">Loading…</div> : offers.length===0 ? <div className="text-muted text-center py-4">No offer cards yet.</div> : offers.map(o=>(
          <div key={o._id} className="border-bottom pb-3 mb-3">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <div className="fw-bold">{o.isActive ? '🟢' : '⚪'} {o.title} <span className="badge bg-warning text-dark ms-1">{o.badge}</span></div>
                <div className="text-muted small">Target: {o.targetType}{o.course?` (${o.course.code})`:o.planCode?` (${o.planCode})`:''} • {o.originalPrice?`KES ${o.originalPrice} → `:''}KES {o.offerPrice||o.originalPrice} {o.validUntil?`• until ${new Date(o.validUntil).toLocaleDateString()}`:''}</div>
                {o.description && <div className="small mt-1">{o.description}</div>}
              </div>
              <div>
                <button className="btn btn-sm btn-outline-primary me-1" onClick={()=>edit(o)}>Edit</button>
                <button className="btn btn-sm btn-outline-warning me-1" onClick={()=>toggle(o)}>{o.isActive?'Deactivate':'Activate'}</button>
                <button className="btn btn-sm btn-outline-danger" onClick={()=>del(o)}>Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
};
export default AdminOffers;
