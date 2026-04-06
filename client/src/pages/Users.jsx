import { useEffect, useState } from 'react';
import api from '../api/client.js';

export default function Users() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState({ username: '', password: '', fullName: '', role: 'staff' });
  const [err, setErr] = useState('');

  const load = () =>
    api
      .get('/users')
      .then(({ data }) => setList(data))
      .catch((e) => setErr(e.response?.data?.message || e.message));

  useEffect(() => {
    load();
  }, []);

  const create = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      await api.post('/users', form);
      setForm({ username: '', password: '', fullName: '', role: 'staff' });
      load();
    } catch (e2) {
      setErr(e2.response?.data?.message || e2.message);
    }
  };

  const toggleActive = async (u) => {
    try {
      await api.patch(`/users/${u._id}`, { isActive: !u.isActive });
      load();
    } catch (e2) {
      setErr(e2.response?.data?.message || e2.message);
    }
  };

  const remove = async (id) => {
    if (!confirm('Delete user?')) return;
    try {
      await api.delete(`/users/${id}`);
      load();
    } catch (e2) {
      setErr(e2.response?.data?.message || e2.message);
    }
  };

  return (
    <>
      <h1 className="page-title">Users (Admin)</h1>
      <div className="card">
        <h2 style={{ marginTop: 0, fontSize: '1.1rem' }}>Add user</h2>
        <form onSubmit={create}>
          <div className="form-row cols-2">
            <div>
              <label>Username</label>
              <input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required />
            </div>
            <div>
              <label>Password</label>
              <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={6} />
            </div>
          </div>
          <div className="form-row cols-2">
            <div>
              <label>Full name</label>
              <input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            </div>
            <div>
              <label>Role</label>
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="staff">Staff</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>
          {err && <p className="error-msg">{err}</p>}
          <button type="submit" className="btn btn-primary">
            Create
          </button>
        </form>
      </div>
      <div className="card table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>Username</th>
              <th>Name</th>
              <th>Role</th>
              <th>Active</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {list.map((u) => (
              <tr key={u._id}>
                <td>{u.username}</td>
                <td>{u.fullName || '—'}</td>
                <td>{u.role}</td>
                <td>{u.isActive ? 'Yes' : 'No'}</td>
                <td>
                  <button type="button" className="btn btn-secondary" style={{ marginRight: '0.35rem' }} onClick={() => toggleActive(u)}>
                    {u.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                  <button type="button" className="btn btn-danger" onClick={() => remove(u._id)}>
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
