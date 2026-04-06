import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/client.js';

export default function PurchaseDetail() {
  const { id } = useParams();
  const [p, setP] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    api
      .get(`/purchases/${id}`)
      .then(({ data }) => setP(data))
      .catch((e) => setErr(e.response?.data?.message || e.message));
  }, [id]);

  if (err) return <p className="error-msg">{err}</p>;
  if (!p) return <p className="empty">Loading…</p>;

  return (
    <>
      <p>
        <Link to="/purchases">← Purchases</Link>
      </p>
      <h1 className="page-title">Purchase detail</h1>
      <div className="card">
        <p>
          <strong>Supplier:</strong> {p.supplier?.name}
        </p>
        <p>
          <strong>Date:</strong> {new Date(p.purchasedAt).toLocaleString()}
        </p>
        <p>
          <strong>Invoice ref:</strong> {p.invoiceRef || '—'}
        </p>
        <p>
          <strong>Recorded by:</strong> {p.createdBy?.username || '—'}
        </p>
      </div>
      <div className="card table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>Medicine</th>
              <th>Qty</th>
              <th>Unit cost</th>
              <th>Line</th>
            </tr>
          </thead>
          <tbody>
            {p.items.map((it, idx) => (
              <tr key={idx}>
                <td>{it.medicineName}</td>
                <td>{it.quantity}</td>
                <td>${Number(it.unitCost).toFixed(2)}</td>
                <td>${Number(it.lineTotal).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p style={{ textAlign: 'right', marginTop: '0.75rem', fontWeight: 700 }}>
          Total: ${Number(p.totalAmount).toFixed(2)}
        </p>
      </div>
    </>
  );
}
