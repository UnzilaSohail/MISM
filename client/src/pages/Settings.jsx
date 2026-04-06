import { useEffect, useState } from 'react';
import api from '../api/client.js';

export default function Settings() {
  const [form, setForm] = useState({ taxPercent: 5, lowStockDefaultThreshold: 10, expiryAlertDays: 90 });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    api
      .get('/settings')
      .then(({ data }) => setForm(data))
      .catch((e) => setErr(e.response?.data?.message || e.message));
  }, []);

  const save = async (e) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    try {
      const { data } = await api.patch('/settings', {
        taxPercent: Number(form.taxPercent),
        lowStockDefaultThreshold: Number(form.lowStockDefaultThreshold),
        expiryAlertDays: Number(form.expiryAlertDays),
      });
      setForm(data);
      setMsg('Saved');
    } catch (e2) {
      setErr(e2.response?.data?.message || e2.message);
    }
  };

  return (
    <>
      <h1 className="page-title">System settings (Admin)</h1>
      <div className="card">
        <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
          Defaults apply to new sales tax calculation and dashboard alerts. Per-medicine thresholds override low-stock default.
        </p>
        <form onSubmit={save}>
          <div className="form-row cols-2">
            <div>
              <label>Default tax %</label>
              <input type="number" min="0" step="0.1" value={form.taxPercent} onChange={(e) => setForm({ ...form, taxPercent: e.target.value })} />
            </div>
            <div>
              <label>Default low stock threshold</label>
              <input
                type="number"
                min="0"
                value={form.lowStockDefaultThreshold}
                onChange={(e) => setForm({ ...form, lowStockDefaultThreshold: e.target.value })}
              />
            </div>
          </div>
          <div className="form-row">
            <label>Expiry alert window (days)</label>
            <input type="number" min="1" value={form.expiryAlertDays} onChange={(e) => setForm({ ...form, expiryAlertDays: e.target.value })} />
          </div>
          {err && <p className="error-msg">{err}</p>}
          {msg && <p style={{ color: 'var(--primary-dark)' }}>{msg}</p>}
          <button type="submit" className="btn btn-primary">
            Save
          </button>
        </form>
      </div>
    </>
  );
}
