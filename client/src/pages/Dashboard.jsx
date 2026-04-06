import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client.js';

function fmtDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString();
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    api
      .get('/reports/dashboard')
      .then(({ data }) => setData(data))
      .catch((e) => setErr(e.response?.data?.message || e.message));
  }, []);

  if (err) return <p className="error-msg">{err}</p>;
  if (!data) return <p className="empty">Loading dashboard…</p>;

  return (
    <>
      <h1 className="page-title">Dashboard</h1>
      <div className="grid-3">
        <div className="card stat">
          <div className="stat-value">{data.today.saleCount}</div>
          <div className="stat-label">Sales today</div>
        </div>
        <div className="card stat">
          <div className="stat-value">${data.today.revenue.toFixed(2)}</div>
          <div className="stat-label">Revenue today</div>
        </div>
        <div className="card stat">
          <div className="stat-value">{data.alerts.lowStock.length}+</div>
          <div className="stat-label">Low stock SKUs</div>
        </div>
      </div>

      <div className="card">
        <h2 style={{ margin: '0 0 0.75rem', fontSize: '1.1rem' }}>Alerts</h2>
        <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>
          Low stock threshold: {data.settings.lowStockDefaultThreshold} units · Expiry window:{' '}
          {data.settings.expiryAlertDays} days
        </p>

        <h3 style={{ fontSize: '0.95rem', margin: '0.75rem 0 0.5rem' }}>Low stock</h3>
        {data.alerts.lowStock.length === 0 ? (
          <p className="empty" style={{ padding: '0.5rem' }}>
            None
          </p>
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>Medicine</th>
                  <th>Qty</th>
                  <th>Threshold</th>
                </tr>
              </thead>
              <tbody>
                {data.alerts.lowStock.map((m) => (
                  <tr key={m._id}>
                    <td>{m.name}</td>
                    <td>
                      <span className="badge badge-warn">{m.quantity}</span>
                    </td>
                    <td>{m.lowStockThreshold ?? data.settings.lowStockDefaultThreshold}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <h3 style={{ fontSize: '0.95rem', margin: '1rem 0 0.5rem' }}>Expired</h3>
        {data.alerts.expired.length === 0 ? (
          <p className="empty" style={{ padding: '0.5rem' }}>
            None
          </p>
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>Medicine</th>
                  <th>Expiry</th>
                  <th>Qty</th>
                </tr>
              </thead>
              <tbody>
                {data.alerts.expired.map((m) => (
                  <tr key={m._id}>
                    <td>{m.name}</td>
                    <td>
                      <span className="badge badge-danger">{fmtDate(m.expiryDate)}</span>
                    </td>
                    <td>{m.quantity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <h3 style={{ fontSize: '0.95rem', margin: '1rem 0 0.5rem' }}>Expiring soon</h3>
        {data.alerts.expiringSoon.length === 0 ? (
          <p className="empty" style={{ padding: '0.5rem' }}>
            None in window
          </p>
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>Medicine</th>
                  <th>Expiry</th>
                  <th>Qty</th>
                </tr>
              </thead>
              <tbody>
                {data.alerts.expiringSoon.map((m) => (
                  <tr key={m._id}>
                    <td>{m.name}</td>
                    <td>{fmtDate(m.expiryDate)}</td>
                    <td>{m.quantity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p>
        <Link to="/sales/new">New sale</Link>
        {' · '}
        <Link to="/reports">View reports</Link>
      </p>
    </>
  );
}
