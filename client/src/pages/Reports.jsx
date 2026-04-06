import { useState } from 'react';
import api from '../api/client.js';

export default function Reports() {
  const [tab, setTab] = useState('daily');
  const [dailyDate, setDailyDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [daily, setDaily] = useState(null);
  const [monthly, setMonthly] = useState(null);
  const [stock, setStock] = useState(null);
  const [expiry, setExpiry] = useState(null);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const loadDaily = () => {
    setLoading(true);
    setErr('');
    api
      .get('/reports/sales/daily', { params: { date: dailyDate } })
      .then(({ data }) => setDaily(data))
      .catch((e) => setErr(e.response?.data?.message || e.message))
      .finally(() => setLoading(false));
  };

  const loadMonthly = () => {
    setLoading(true);
    setErr('');
    api
      .get('/reports/sales/monthly', { params: { year, month } })
      .then(({ data }) => setMonthly(data))
      .catch((e) => setErr(e.response?.data?.message || e.message))
      .finally(() => setLoading(false));
  };

  const loadStock = () => {
    setLoading(true);
    setErr('');
    api
      .get('/reports/stock')
      .then(({ data }) => setStock(data))
      .catch((e) => setErr(e.response?.data?.message || e.message))
      .finally(() => setLoading(false));
  };

  const loadExpiry = () => {
    setLoading(true);
    setErr('');
    api
      .get('/reports/expiry')
      .then(({ data }) => setExpiry(data))
      .catch((e) => setErr(e.response?.data?.message || e.message))
      .finally(() => setLoading(false));
  };

  return (
    <>
      <h1 className="page-title">Reports</h1>
      <div className="tabs">
        <button type="button" className={tab === 'daily' ? 'active' : ''} onClick={() => setTab('daily')}>
          Daily sales
        </button>
        <button type="button" className={tab === 'monthly' ? 'active' : ''} onClick={() => setTab('monthly')}>
          Monthly sales
        </button>
        <button type="button" className={tab === 'stock' ? 'active' : ''} onClick={() => setTab('stock')}>
          Stock
        </button>
        <button type="button" className={tab === 'expiry' ? 'active' : ''} onClick={() => setTab('expiry')}>
          Expiry
        </button>
      </div>
      {err && <p className="error-msg">{err}</p>}
      {loading && <p className="empty">Loading…</p>}

      {tab === 'daily' && (
        <div className="card">
          <div className="toolbar">
            <input type="date" value={dailyDate} onChange={(e) => setDailyDate(e.target.value)} />
            <button type="button" className="btn btn-primary" onClick={loadDaily}>
              Run report
            </button>
          </div>
          {daily && (
            <>
              <p>
                <strong>Date:</strong> {daily.date} · <strong>Sales:</strong> {daily.saleCount} ·{' '}
                <strong>Revenue:</strong> ${daily.totalRevenue.toFixed(2)} · <strong>Units:</strong> {daily.totalUnitsSold}
              </p>
              <div className="table-wrap">
                <table className="data">
                  <thead>
                    <tr>
                      <th>Invoice</th>
                      <th>Customer</th>
                      <th>Total</th>
                      <th>Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {daily.sales.map((s) => (
                      <tr key={s._id}>
                        <td>{s.invoiceNumber}</td>
                        <td>{s.customerName}</td>
                        <td>${Number(s.totalAmount).toFixed(2)}</td>
                        <td>{new Date(s.soldAt).toLocaleTimeString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {tab === 'monthly' && (
        <div className="card">
          <div className="toolbar">
            <input type="number" value={year} onChange={(e) => setYear(Number(e.target.value))} style={{ width: '100px' }} />
            <input type="number" min="1" max="12" value={month} onChange={(e) => setMonth(Number(e.target.value))} style={{ width: '80px' }} />
            <button type="button" className="btn btn-primary" onClick={loadMonthly}>
              Run report
            </button>
          </div>
          {monthly && (
            <>
              <p>
                <strong>Month:</strong> {monthly.year}-{String(monthly.month).padStart(2, '0')} · <strong>Sales:</strong>{' '}
                {monthly.saleCount} · <strong>Revenue:</strong> ${monthly.totalRevenue.toFixed(2)}
              </p>
              <div className="table-wrap">
                <table className="data">
                  <thead>
                    <tr>
                      <th>Day</th>
                      <th>Sales count</th>
                      <th>Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(monthly.byDay)
                      .sort(([a], [b]) => a.localeCompare(b))
                      .map(([day, v]) => (
                        <tr key={day}>
                          <td>{day}</td>
                          <td>{v.count}</td>
                          <td>${Number(v.revenue).toFixed(2)}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {tab === 'stock' && (
        <div className="card">
          <button type="button" className="btn btn-primary" onClick={loadStock} style={{ marginBottom: '1rem' }}>
            Load stock report
          </button>
          {stock && (
            <>
              <p>
                SKUs: {stock.summary.totalSKUs} · Total units: {stock.summary.totalUnits} · Low stock lines:{' '}
                {stock.summary.lowStockCount} · Expired SKUs: {stock.summary.expiredCount}
              </p>
              <div className="table-wrap">
                <table className="data">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Category</th>
                      <th>Qty</th>
                      <th>Expiry</th>
                      <th>Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stock.medicines.map((m) => (
                      <tr key={m._id}>
                        <td>{m.name}</td>
                        <td>{m.category || '—'}</td>
                        <td>{m.quantity}</td>
                        <td>{new Date(m.expiryDate).toLocaleDateString()}</td>
                        <td>${Number(m.price).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {tab === 'expiry' && (
        <div className="card">
          <button type="button" className="btn btn-primary" onClick={loadExpiry} style={{ marginBottom: '1rem' }}>
            Load expiry report
          </button>
          {expiry && (
            <>
              <p style={{ color: 'var(--muted)' }}>Alert window: next {expiry.alertDays} days</p>
              <h3 style={{ fontSize: '1rem' }}>Already expired</h3>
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
                    {expiry.expired.map((m) => (
                      <tr key={m._id}>
                        <td>{m.name}</td>
                        <td>
                          <span className="badge badge-danger">{new Date(m.expiryDate).toLocaleDateString()}</span>
                        </td>
                        <td>{m.quantity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {expiry.expired.length === 0 && <p className="empty">None</p>}
              </div>
              <h3 style={{ fontSize: '1rem', marginTop: '1rem' }}>Expiring soon</h3>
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
                    {expiry.expiringSoon.map((m) => (
                      <tr key={m._id}>
                        <td>{m.name}</td>
                        <td>
                          <span className="badge badge-warn">{new Date(m.expiryDate).toLocaleDateString()}</span>
                        </td>
                        <td>{m.quantity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {expiry.expiringSoon.length === 0 && <p className="empty">None in window</p>}
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
