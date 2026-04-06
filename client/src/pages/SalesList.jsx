import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client.js';

export default function SalesList() {
  const [sales, setSales] = useState([]);
  const [err, setErr] = useState('');

  useEffect(() => {
    api
      .get('/sales', { params: { limit: 200 } })
      .then(({ data }) => setSales(data))
      .catch((e) => setErr(e.response?.data?.message || e.message));
  }, []);

  return (
    <>
      <div className="toolbar" style={{ justifyContent: 'space-between' }}>
        <h1 className="page-title" style={{ margin: 0 }}>
          Sales
        </h1>
        <Link to="/sales/new" className="btn btn-primary" style={{ textDecoration: 'none' }}>
          New sale
        </Link>
      </div>
      {err && <p className="error-msg">{err}</p>}
      <div className="card table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>Invoice</th>
              <th>Customer</th>
              <th>Date</th>
              <th>Total</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {sales.map((s) => (
              <tr key={s._id}>
                <td>{s.invoiceNumber}</td>
                <td>{s.customer?.name || s.customerName}</td>
                <td>{new Date(s.soldAt).toLocaleString()}</td>
                <td>${Number(s.totalAmount).toFixed(2)}</td>
                <td>
                  <Link to={`/sales/${s._id}`}>Invoice</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {sales.length === 0 && <p className="empty">No sales yet</p>}
      </div>
    </>
  );
}
