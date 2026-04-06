import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client.js';

export default function Customers() {
  const [list, setList] = useState([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ name: '', phone: '', email: '', address: '' });
  const [editing, setEditing] = useState(null);
  const [err, setErr] = useState('');

  const load = () =>
    api
      .get('/customers', { params: { search: search || undefined } })
      .then(({ data }) => setList(data))
      .catch((e) => setErr(e.response?.data?.message || e.message));

  useEffect(() => {
    load();
  }, [search]);

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      if (editing) {
        await api.patch(`/customers/${editing}`, form);
      } else {
        await api.post('/customers', form);
      }
      setForm({ name: '', phone: '', email: '', address: '' });
      setEditing(null);
      load();
    } catch (e2) {
      setErr(e2.response?.data?.message || e2.message);
    }
  };

  const startEdit = (c) => {
    setEditing(c._id);
    setForm({
      name: c.name,
      phone: c.phone || '',
      email: c.email || '',
      address: c.address || '',
    });
  };

  const remove = async (id) => {
    if (!confirm('Delete customer?')) return;
    try {
      await api.delete(`/customers/${id}`);
      load();
    } catch (e2) {
      setErr(e2.response?.data?.message || e2.message);
    }
  };

  return (
    <>
      <h1 className="page-title">Customers</h1>
      <div className="toolbar">
        <input placeholder="Search…" value={search} onChange={(e) => setSearch(e.target.value)} style={{ maxWidth: '260px' }} />
      </div>
      <div className="card">
        <h2 style={{ marginTop: 0, fontSize: '1.1rem' }}>{editing ? 'Edit customer' : 'Add customer'}</h2>
        <form onSubmit={submit}>
          <div className="form-row cols-2">
            <div>
              <label>Name</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div>
              <label>Phone</label>
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
          </div>
          <div className="form-row cols-2">
            <div>
              <label>Email</label>
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label>Address</label>
              <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </div>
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
                  setForm({ name: '', phone: '', email: '', address: '' });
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
              <th>Phone</th>
              <th>Email</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {list.map((c) => (
              <tr key={c._id}>
                <td>{c.name}</td>
                <td>{c.phone || '—'}</td>
                <td>{c.email || '—'}</td>
                <td>
                  <Link to={`/customers/${c._id}`} style={{ marginRight: '0.5rem' }}>
                    History
                  </Link>
                  <button type="button" className="btn btn-secondary" style={{ marginRight: '0.35rem' }} onClick={() => startEdit(c)}>
                    Edit
                  </button>
                  <button type="button" className="btn btn-danger" onClick={() => remove(c._id)}>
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
