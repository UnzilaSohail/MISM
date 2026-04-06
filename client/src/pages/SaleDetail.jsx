import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/client.js';

export default function SaleDetail() {
  const { id } = useParams();
  const [sale, setSale] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    api
      .get(`/sales/${id}`)
      .then(({ data }) => setSale(data))
      .catch((e) => setErr(e.response?.data?.message || e.message));
  }, [id]);

  const print = () => window.print();

  if (err) return <p className="error-msg">{err}</p>;
  if (!sale) return <p className="empty">Loading…</p>;

  return (
    <>
      <p className="no-print">
        <Link to="/sales">← Sales</Link>
      </p>
      <div className="toolbar no-print" style={{ justifyContent: 'space-between' }}>
        <h1 className="page-title" style={{ margin: 0 }}>
          Invoice
        </h1>
        <button type="button" className="btn btn-primary" onClick={print}>
          Print invoice
        </button>
      </div>

      <div className="card invoice-print">
        <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
          <h2 style={{ margin: 0, color: 'var(--primary-dark)' }}>Medical Store</h2>
          <p style={{ margin: '0.25rem 0', color: 'var(--muted)', fontSize: '0.9rem' }}>Invoice / Bill</p>
        </div>
        <p>
          <strong>Invoice #:</strong> {sale.invoiceNumber}
        </p>
        <p>
          <strong>Date:</strong> {new Date(sale.soldAt).toLocaleString()}
        </p>
        <p>
          <strong>Customer:</strong> {sale.customer?.name || sale.customerName}
        </p>
        {sale.customer?.phone && (
          <p>
            <strong>Phone:</strong> {sale.customer.phone}
          </p>
        )}
        <table className="data" style={{ marginTop: '1rem' }}>
          <thead>
            <tr>
              <th>Item</th>
              <th>Batch</th>
              <th>Qty</th>
              <th>Price</th>
              <th>Line</th>
            </tr>
          </thead>
          <tbody>
            {sale.items.map((it, idx) => (
              <tr key={idx}>
                <td>{it.medicineName}</td>
                <td>{it.batchNumber || '—'}</td>
                <td>{it.quantity}</td>
                <td>${Number(it.unitPrice).toFixed(2)}</td>
                <td>${Number(it.lineTotal).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div style={{ marginTop: '1rem', textAlign: 'right' }}>
          <p>Subtotal: ${Number(sale.subtotal).toFixed(2)}</p>
          <p>
            Discount ({sale.discountPercent}%): -${Number(sale.discountAmount).toFixed(2)}
          </p>
          <p>
            Tax ({sale.taxPercent}%): ${Number(sale.taxAmount).toFixed(2)}
          </p>
          <p style={{ fontSize: '1.2rem', fontWeight: 700 }}>Total: ${Number(sale.totalAmount).toFixed(2)}</p>
        </div>
        <p style={{ marginTop: '2rem', fontSize: '0.85rem', color: 'var(--muted)', textAlign: 'center' }}>
          Thank you for your purchase.
        </p>
      </div>
    </>
  );
}
