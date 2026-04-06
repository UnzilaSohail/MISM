import { useEffect, useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/client.js';

function newLine() {
  return { medicineId: '', quantity: 1, unitCost: '' };
}

export default function NewPurchase() {
  const navigate = useNavigate();
  const [medicines, setMedicines] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [supplierId, setSupplierId] = useState('');
  const [invoiceRef, setInvoiceRef] = useState('');
  const [lines, setLines] = useState([newLine()]);
  const [err, setErr] = useState('');

  useEffect(() => {
    api.get('/medicines').then(({ data }) => setMedicines(data));
    api.get('/suppliers').then(({ data }) => setSuppliers(data));
  }, []);

  const medMap = useMemo(() => Object.fromEntries(medicines.map((m) => [m._id, m])), [medicines]);

  const total = useMemo(() => {
    let t = 0;
    for (const line of lines) {
      const m = medMap[line.medicineId];
      if (!m || !line.quantity) continue;
      const cost = line.unitCost !== '' ? Number(line.unitCost) : m.price;
      t += cost * Number(line.quantity);
    }
    return Math.round(t * 100) / 100;
  }, [lines, medMap]);

  const updateLine = (i, field, value) => {
    const next = [...lines];
    next[i] = { ...next[i], [field]: value };
    setLines(next);
  };

  const addLine = () => setLines([...lines, newLine()]);
  const removeLine = (i) => setLines(lines.filter((_, j) => j !== i));

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    if (!supplierId) {
      setErr('Select supplier');
      return;
    }
    const items = lines
      .filter((l) => l.medicineId && l.quantity > 0)
      .map((l) => ({
        medicineId: l.medicineId,
        quantity: Number(l.quantity),
        unitCost: l.unitCost === '' ? medMap[l.medicineId].price : Number(l.unitCost),
      }));
    if (items.length === 0) {
      setErr('Add at least one item');
      return;
    }
    try {
      const { data } = await api.post('/purchases', {
        supplier: supplierId,
        invoiceRef,
        items,
      });
      navigate(`/purchases/${data._id}`);
    } catch (e2) {
      setErr(e2.response?.data?.message || e2.message);
    }
  };

  return (
    <>
      <p>
        <Link to="/purchases">← Purchases</Link>
      </p>
      <h1 className="page-title">Record purchase</h1>
      <form onSubmit={submit} className="card">
        <div className="form-row cols-2">
          <div>
            <label>Supplier</label>
            <select value={supplierId} onChange={(e) => setSupplierId(e.target.value)} required>
              <option value="">Select…</option>
              {suppliers.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label>Supplier invoice reference</label>
            <input value={invoiceRef} onChange={(e) => setInvoiceRef(e.target.value)} placeholder="Optional" />
          </div>
        </div>

        <h2 style={{ fontSize: '1rem', margin: '1rem 0 0.5rem' }}>Stock in</h2>
        {lines.map((line, i) => (
          <div key={i} className="form-row cols-2" style={{ alignItems: 'end' }}>
            <div>
              <label>Medicine</label>
              <select value={line.medicineId} onChange={(e) => updateLine(i, 'medicineId', e.target.value)} required={i === 0}>
                <option value="">Select…</option>
                {medicines.map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.name} (current {m.quantity})
                  </option>
                ))}
              </select>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <div style={{ minWidth: '80px' }}>
                <label>Qty</label>
                <input type="number" min="1" value={line.quantity} onChange={(e) => updateLine(i, 'quantity', e.target.value)} />
              </div>
              <div style={{ minWidth: '100px' }}>
                <label>Unit cost</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder={line.medicineId && medMap[line.medicineId] ? String(medMap[line.medicineId].price) : ''}
                  value={line.unitCost}
                  onChange={(e) => updateLine(i, 'unitCost', e.target.value)}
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

        <p style={{ marginTop: '1rem' }}>
          <strong>Total:</strong> ${total.toFixed(2)}
        </p>
        {err && <p className="error-msg">{err}</p>}
        <button type="submit" className="btn btn-primary" style={{ marginTop: '0.5rem' }}>
          Save purchase & update stock
        </button>
      </form>
    </>
  );
}
