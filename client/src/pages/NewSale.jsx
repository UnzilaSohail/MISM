import { useEffect, useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/client.js';

function newLine() {
  return { medicineId: '', quantity: 1, unitPrice: '' };
}

export default function NewSale() {
  const navigate = useNavigate();
  const [medicines, setMedicines] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [settings, setSettings] = useState({ taxPercent: 5, discountPercent: 0 });
  const [customerId, setCustomerId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [lines, setLines] = useState([newLine()]);
  const [taxPercent, setTaxPercent] = useState(5);
  const [discountPercent, setDiscountPercent] = useState(0);
  const [err, setErr] = useState('');

  useEffect(() => {
    api.get('/medicines').then(({ data }) => setMedicines(data));
    api.get('/customers').then(({ data }) => setCustomers(data));
    api.get('/settings').then(({ data }) => {
      setSettings(data);
      setTaxPercent(data.taxPercent ?? 5);
    });
  }, []);

  const medMap = useMemo(() => Object.fromEntries(medicines.map((m) => [m._id, m])), [medicines]);

  const { subtotal, discountAmount, taxAmount, total } = useMemo(() => {
    let sub = 0;
    for (const line of lines) {
      const m = medMap[line.medicineId];
      if (!m || !line.quantity) continue;
      const unit = line.unitPrice !== '' ? Number(line.unitPrice) : m.price;
      sub += unit * Number(line.quantity);
    }
    sub = Math.round(sub * 100) / 100;
    const discPct = Math.min(100, Math.max(0, Number(discountPercent) || 0));
    const disc = Math.round((sub * discPct) / 100 * 100) / 100;
    const after = Math.round((sub - disc) * 100) / 100;
    const tax = Math.round((after * (Number(taxPercent) || 0)) / 100 * 100) / 100;
    const tot = Math.round((after + tax) * 100) / 100;
    return { subtotal: sub, discountAmount: disc, taxAmount: tax, total: tot };
  }, [lines, medMap, discountPercent, taxPercent]);

  const updateLine = (i, field, value) => {
    const next = [...lines];
    next[i] = { ...next[i], [field]: value };
    if (field === 'medicineId' && value && medMap[value]) {
      next[i].unitPrice = '';
    }
    setLines(next);
  };

  const addLine = () => setLines([...lines, newLine()]);
  const removeLine = (i) => setLines(lines.filter((_, j) => j !== i));

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    const items = lines
      .filter((l) => l.medicineId && l.quantity > 0)
      .map((l) => ({
        medicineId: l.medicineId,
        quantity: Number(l.quantity),
        unitPrice: l.unitPrice === '' ? undefined : Number(l.unitPrice),
      }));
    if (items.length === 0) {
      setErr('Add at least one item');
      return;
    }
    try {
      const { data } = await api.post('/sales', {
        customer: customerId || undefined,
        customerName: customerName || undefined,
        items,
        taxPercent,
        discountPercent,
      });
      navigate(`/sales/${data._id}`);
    } catch (e2) {
      setErr(e2.response?.data?.message || e2.message);
    }
  };

  return (
    <>
      <p>
        <Link to="/sales">← Sales</Link>
      </p>
      <h1 className="page-title">New sale</h1>
      <form onSubmit={submit} className="card">
        <div className="form-row cols-2">
          <div>
            <label>Customer (optional)</label>
            <select value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
              <option value="">Walk-in</option>
              {customers.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label>Walk-in name (if no customer selected)</label>
            <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Walk-in" />
          </div>
        </div>

        <h2 style={{ fontSize: '1rem', margin: '1rem 0 0.5rem' }}>Line items</h2>
        {lines.map((line, i) => (
          <div key={i} className="form-row cols-2" style={{ alignItems: 'end' }}>
            <div>
              <label>Medicine</label>
              <select value={line.medicineId} onChange={(e) => updateLine(i, 'medicineId', e.target.value)} required={i === 0}>
                <option value="">Select…</option>
                {medicines.map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.name} — stock {m.quantity} @ ${m.price}
                  </option>
                ))}
              </select>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <div style={{ minWidth: '80px' }}>
                <label>Qty</label>
                <input
                  type="number"
                  min="1"
                  value={line.quantity}
                  onChange={(e) => updateLine(i, 'quantity', e.target.value)}
                />
              </div>
              <div style={{ minWidth: '100px' }}>
                <label>Unit price</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder={line.medicineId && medMap[line.medicineId] ? String(medMap[line.medicineId].price) : ''}
                  value={line.unitPrice}
                  onChange={(e) => updateLine(i, 'unitPrice', e.target.value)}
                />
              </div>
              <button type="button" className="btn btn-danger" style={{ alignSelf: 'end' }} onClick={() => removeLine(i)} disabled={lines.length === 1}>
                Remove
              </button>
            </div>
          </div>
        ))}
        <button type="button" className="btn btn-secondary" onClick={addLine} style={{ marginTop: '0.5rem' }}>
          Add line
        </button>

        <div className="form-row cols-2" style={{ marginTop: '1.25rem' }}>
          <div>
            <label>Tax % (default from settings: {settings.taxPercent})</label>
            <input type="number" min="0" step="0.1" value={taxPercent} onChange={(e) => setTaxPercent(e.target.value)} />
          </div>
          <div>
            <label>Discount %</label>
            <input type="number" min="0" max="100" step="0.1" value={discountPercent} onChange={(e) => setDiscountPercent(e.target.value)} />
          </div>
        </div>

        <div className="card" style={{ marginTop: '1rem', background: 'var(--bg)' }}>
          <p>
            Subtotal: <strong>${subtotal.toFixed(2)}</strong>
          </p>
          <p>
            Discount: <strong>-${discountAmount.toFixed(2)}</strong>
          </p>
          <p>
            Tax: <strong>${taxAmount.toFixed(2)}</strong>
          </p>
          <p style={{ fontSize: '1.15rem' }}>
            Total: <strong>${total.toFixed(2)}</strong>
          </p>
        </div>

        {err && <p className="error-msg">{err}</p>}
        <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem' }}>
          Complete sale
        </button>
      </form>
    </>
  );
}
