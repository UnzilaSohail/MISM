import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/client.js';

export default function CustomerDetail() {
  const { id } = useParams();
  const [customer, setCustomer] = useState(null);
  const [sales, setSales] = useState([]);
  const [err, setErr] = useState('');

  useEffect(() => {
    api
      .get(`/customers/${id}`)
      .then(({ data }) => setCustomer(data))
      .catch((e) => setErr(e.response?.data?.message || e.message));
    api
      .get(`/customers/${id}/history`)
      .then(({ data }) => setSales(data))
      .catch(() => {});
  }, [id]);

  if (err) return <p className="error-msg">{err}</p>;
  if (!customer) return <p className="empty">Loading…</p>;

  return (
    <>
      <p>
        <Link to="/customers">← Customers</Link>
      </p>
      <h1 className="page-title">{customer.name}</h1>
      <div className="card">
        <p>
          <strong>Phone:</strong> {customer.phone || '—'}
        </p>
        <p>
          <strong>Email:</strong> {customer.email || '—'}
        </p>
        <p>
          <strong>Address:</strong> {customer.address || '—'}
        </p>
      </div>
      <h2 style={{ fontSize: '1.1rem' }}>Purchase history</h2>
      <div className="card table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>Date</th>
              <th>Invoice</th>
              <th>Total</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {sales.map((s) => (
              <tr key={s._id}>
                <td>{new Date(s.soldAt).toLocaleString()}</td>
                <td>{s.invoiceNumber}</td>
                <td>${Number(s.totalAmount).toFixed(2)}</td>
                <td>
                  <Link to={`/sales/${s._id}`}>View</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {sales.length === 0 && <p className="empty">No sales</p>}
      </div>
    </>
  );
}
