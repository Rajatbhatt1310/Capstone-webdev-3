'use client';
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useApp } from '../../components/Providers';

export default function Orders() {
  const { token, user, ready } = useApp();
  const [orders, setOrders] = useState([]);
  const [err, setErr] = useState('');
  const load = () => api('/orders/my-orders', { token }).then((d) => setOrders(d.data)).catch((e) => setErr(e.message));
  useEffect(() => { if (token) load(); }, [token]);

  async function cancel(id) {
    try { await api(`/orders/${id}/cancel`, { method: 'PUT', token }); load(); } catch (e) { setErr(e.message); }
  }
  if (ready && !user) return <p>Please log in to see your orders.</p>;

  return (
    <>
      <h1>My orders</h1>
      {err && <p className="err">{err}</p>}
      {!orders.length && <p className="muted">You haven't placed any orders yet.</p>}
      <table>
        <tbody>
          {orders.map((o) => (
            <tr key={o._id}>
              <td><b>{o._id.slice(-6).toUpperCase()}</b><br /><span className="muted">{new Date(o.createdAt).toLocaleDateString()}</span></td>
              <td>{o.items.map((i) => `${i.name} × ${i.quantity}`).join(', ')}</td>
              <td>₹{o.total}</td><td><span className={`badge ${o.status}`}>{o.status}</span></td>
              <td>{o.status === 'Pending' && <button className="danger" onClick={() => cancel(o._id)}>Cancel</button>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
