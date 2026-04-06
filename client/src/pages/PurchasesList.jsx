import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client.js';

export default function PurchasesList() {
  const [list, setList] = useState([]);
  const [err, setErr] = useState('');

  useEffect(() => {
    api
      .get('/purchases', { params: { limit: 200 } })
      .then(({ data }) => setList(data))
      .catch((e) => setErr(e.response?.data?.message || e.message));
  }, []);

  return (
    <>
      <div className="toolbar" style={{ justifyContent: 'space-between' }}>
        <h1 className="page-title" style={{ margin: 0 }}>
          Purchases
        </h1>
        <Link to="/purchases/new" className="btn btn-primary" style={{ textDecoration: 'none' }}>
          Record purchase
        </Link>
      </div>
      {err && <p className="error-msg">{err}</p>}
      <div className="card table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>Date</th>
              <th>Supplier</th>
              <th>Invoice ref</th>
              <th>Total</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {list.map((p) => (
              <tr key={p._id}>
                <td>{new Date(p.purchasedAt).toLocaleString()}</td>
                <td>{p.supplier?.name}</td>
                <td>{p.invoiceRef || '—'}</td>
                <td>${Number(p.totalAmount).toFixed(2)}</td>
                <td>
                  <Link to={`/purchases/${p._id}`}>View</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {list.length === 0 && <p className="empty">No purchases</p>}
      </div>
    </>
  );
}
