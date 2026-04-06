import { useEffect, useState } from 'react';
import api from '../api/client.js';

const emptyForm = {
  name: '',
  category: '',
  batchNumber: '',
  expiryDate: '',
  price: '',
  quantity: '',
  lowStockThreshold: '',
  supplier: '',
};

export default function Medicines() {
  const [list, setList] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [err, setErr] = useState('');

  const load = () => {
    api
      .get('/medicines', { params: { search: search || undefined } })
      .then(({ data }) => setList(data))
      .catch((e) => setErr(e.response?.data?.message || e.message));
  };

  useEffect(() => {
    api.get('/suppliers').then(({ data }) => setSuppliers(data));
  }, []);

  useEffect(() => {
    load();
  }, [search]);

  const openCreate = () => {
    setForm(emptyForm);
    setModal('create');
    setErr('');
  };

  const openEdit = (m) => {
    setForm({
      name: m.name,
      category: m.category || '',
      batchNumber: m.batchNumber || '',
      expiryDate: m.expiryDate ? m.expiryDate.slice(0, 10) : '',
      price: String(m.price),
      quantity: String(m.quantity),
      lowStockThreshold: m.lowStockThreshold != null ? String(m.lowStockThreshold) : '',
      supplier: m.supplier?._id || m.supplier || '',
    });
    setModal(m._id);
    setErr('');
  };

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    const payload = {
      name: form.name,
      category: form.category,
      batchNumber: form.batchNumber,
      expiryDate: form.expiryDate,
      price: Number(form.price),
      quantity: Number(form.quantity),
      lowStockThreshold: form.lowStockThreshold === '' ? undefined : Number(form.lowStockThreshold),
      supplier: form.supplier || undefined,
    };
    try {
      if (modal === 'create') {
        await api.post('/medicines', payload);
      } else {
        await api.patch(`/medicines/${modal}`, payload);
      }
      setModal(null);
      load();
    } catch (e2) {
      setErr(e2.response?.data?.message || e2.message);
    }
  };

  const remove = async (id) => {
    if (!confirm('Delete this medicine?')) return;
    try {
      await api.delete(`/medicines/${id}`);
      load();
    } catch (e2) {
      setErr(e2.response?.data?.message || e2.message);
    }
  };

  return (
    <>
      <h1 className="page-title">Medicines</h1>
      <div className="toolbar">
        <input
          placeholder="Search name or batch…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ maxWidth: '280px' }}
        />
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          Add medicine
        </button>
      </div>
      {err && <p className="error-msg">{err}</p>}
      <div className="card table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>Name</th>
              <th>Category</th>
              <th>Batch</th>
              <th>Expiry</th>
              <th>Price</th>
              <th>Qty</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {list.map((m) => (
              <tr key={m._id}>
                <td>{m.name}</td>
                <td>{m.category || '—'}</td>
                <td>{m.batchNumber || '—'}</td>
                <td>{new Date(m.expiryDate).toLocaleDateString()}</td>
                <td>${Number(m.price).toFixed(2)}</td>
                <td>{m.quantity}</td>
                <td>
                  <button type="button" className="btn btn-secondary" style={{ marginRight: '0.35rem' }} onClick={() => openEdit(m)}>
                    Edit
                  </button>
                  <button type="button" className="btn btn-danger" onClick={() => remove(m._id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {list.length === 0 && <p className="empty">No medicines</p>}
      </div>

      {modal && (
        <div
          className="card"
          style={{
            position: 'fixed',
            inset: 0,
            margin: 'auto',
            maxHeight: '90vh',
            overflow: 'auto',
            maxWidth: '520px',
            zIndex: 50,
            alignSelf: 'center',
          }}
        >
          <h2 style={{ marginTop: 0 }}>{modal === 'create' ? 'Add medicine' : 'Edit medicine'}</h2>
          <form onSubmit={submit}>
            <div className="form-row">
              <label>Name</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="form-row cols-2">
              <div>
                <label>Category</label>
                <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
              </div>
              <div>
                <label>Batch number</label>
                <input value={form.batchNumber} onChange={(e) => setForm({ ...form, batchNumber: e.target.value })} />
              </div>
            </div>
            <div className="form-row cols-2">
              <div>
                <label>Expiry date</label>
                <input type="date" value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} required />
              </div>
              <div>
                <label>Supplier</label>
                <select value={form.supplier} onChange={(e) => setForm({ ...form, supplier: e.target.value })}>
                  <option value="">—</option>
                  {suppliers.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-row cols-2">
              <div>
                <label>Price</label>
                <input type="number" step="0.01" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
              </div>
              <div>
                <label>Quantity</label>
                <input type="number" min="0" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} required />
              </div>
            </div>
            <div className="form-row">
              <label>Low stock threshold</label>
              <input
                type="number"
                min="0"
                placeholder="Default from settings"
                value={form.lowStockThreshold}
                onChange={(e) => setForm({ ...form, lowStockThreshold: e.target.value })}
              />
            </div>
            {err && <p className="error-msg">{err}</p>}
            <div className="toolbar" style={{ marginTop: '1rem' }}>
              <button type="submit" className="btn btn-primary">
                Save
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setModal(null)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
