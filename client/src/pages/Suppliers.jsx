import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client.js';

export default function Suppliers() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState({ name: '', contact: '', address: '' });
  const [editing, setEditing] = useState(null);
  const [err, setErr] = useState('');

  const load = () =>
    api
      .get('/suppliers')
      .then(({ data }) => setList(data))
      .catch((e) => setErr(e.response?.data?.message || e.message));

  useEffect(() => {
    load();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      if (editing) {
        await api.patch(`/suppliers/${editing}`, form);
      } else {
        await api.post('/suppliers', form);
      }
      setForm({ name: '', contact: '', address: '' });
      setEditing(null);
      load();
    } catch (e2) {
      setErr(e2.response?.data?.message || e2.message);
    }
  };

  const startEdit = (s) => {
    setEditing(s._id);
    setForm({ name: s.name, contact: s.contact || '', address: s.address || '' });
  };

  const remove = async (id) => {
    if (!confirm('Delete supplier?')) return;
    try {
      await api.delete(`/suppliers/${id}`);
      load();
    } catch (e2) {
      setErr(e2.response?.data?.message || e2.message);
    }
  };

  return (
    <>
      <h1 className="page-title">Suppliers</h1>
      <div className="card">
        <h2 style={{ marginTop: 0, fontSize: '1.1rem' }}>{editing ? 'Edit supplier' : 'Add supplier'}</h2>
        <form onSubmit={submit}>
          <div className="form-row cols-2">
            <div>
              <label>Name</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div>
              <label>Contact</label>
              <input value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} />
            </div>
          </div>
          <div className="form-row">
            <label>Address</label>
            <textarea rows={2} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </div>
          {err && <p className="error-msg">{err}</p>}
          <div className="toolbar">
            <button type="submit" className="btn btn-primary">
              {editing ? 'Update' : 'Add'}
            </button>
            {editing && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setEditing(null);
                  setForm({ name: '', contact: '', address: '' });
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>
      <div className="card table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>Name</th>
              <th>Contact</th>
              <th>Address</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {list.map((s) => (
              <tr key={s._id}>
                <td>{s.name}</td>
                <td>{s.contact || '—'}</td>
                <td>{s.address || '—'}</td>
                <td>
                  <Link to={`/suppliers/${s._id}`} style={{ marginRight: '0.5rem' }}>
                    Transactions
                  </Link>
                  <button type="button" className="btn btn-secondary" style={{ marginRight: '0.35rem' }} onClick={() => startEdit(s)}>
                    Edit
                  </button>
                  <button type="button" className="btn btn-danger" onClick={() => remove(s._id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
