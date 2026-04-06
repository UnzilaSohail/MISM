import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/client.js';

export default function SupplierDetail() {
  const { id } = useParams();
  const [supplier, setSupplier] = useState(null);
  const [purchases, setPurchases] = useState([]);
  const [err, setErr] = useState('');

  useEffect(() => {
    api
      .get(`/suppliers/${id}`)
      .then(({ data }) => setSupplier(data))
      .catch((e) => setErr(e.response?.data?.message || e.message));
    api
      .get(`/suppliers/${id}/transactions`)
      .then(({ data }) => setPurchases(data))
      .catch(() => {});
  }, [id]);

  if (err) return <p className="error-msg">{err}</p>;
  if (!supplier) return <p className="empty">Loading…</p>;

  return (
    <>
      <p>
        <Link to="/suppliers">← Suppliers</Link>
      </p>
      <h1 className="page-title">{supplier.name}</h1>
      <div className="card">
        <p>
          <strong>Contact:</strong> {supplier.contact || '—'}
        </p>
        <p>
          <strong>Address:</strong> {supplier.address || '—'}
        </p>
      </div>
      <h2 style={{ fontSize: '1.1rem' }}>Purchase history</h2>
      <div className="card table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>Date</th>
              <th>Invoice ref</th>
              <th>Items</th>
              <th>Total</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {purchases.map((p) => (
              <tr key={p._id}>
                <td>{new Date(p.purchasedAt).toLocaleString()}</td>
                <td>{p.invoiceRef || '—'}</td>
                <td>{p.items?.length || 0}</td>
                <td>${Number(p.totalAmount).toFixed(2)}</td>
                <td>
                  <Link to={`/purchases/${p._id}`}>View</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {purchases.length === 0 && <p className="empty">No purchases</p>}
      </div>
    </>
  );
}
