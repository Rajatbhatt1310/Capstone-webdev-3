'use client';
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useApp } from '../../components/Providers';

const empty = { name: '', description: '', price: '', stock: '', category: '' };

export default function Admin() {
  const { token, user, ready } = useApp();
  const [tab, setTab] = useState('products');
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [err, setErr] = useState('');

  const load = () => Promise.all([
    api('/admin/stats', { token }), api('/products?limit=50'), api('/admin/orders', { token }),
  ]).then(([s, p, o]) => { setStats(s.data); setProducts(p.data); setOrders(o.data); }).catch((e) => setErr(e.message));
  useEffect(() => { if (token) load(); }, [token]);

  if (ready && user?.role !== 'admin') return <p className="err">Admin access only.</p>;

  async function save(e) {
    e.preventDefault();
    try {
      const body = { ...form, price: +form.price, stock: +form.stock };
      await api(editing ? `/products/${editing}` : '/products', { method: editing ? 'PUT' : 'POST', token, body });
      setForm(empty); setEditing(null); setErr(''); load();
    } catch (x) { setErr(x.message); }
  }
  const del = async (id) => { try { await api(`/products/${id}`, { method: 'DELETE', token }); load(); } catch (x) { setErr(x.message); } };
  const setStatus = async (id, status) => { try { await api(`/admin/orders/${id}/status`, { method: 'PUT', token, body: { status } }); load(); } catch (x) { setErr(x.message); } };

  return (
    <>
      <h1>Admin dashboard</h1>
      {stats && <div className="stats">
        <div className="card"><b>{stats.users}</b>Customers</div><div className="card"><b>{stats.products}</b>Products</div>
        <div className="card"><b>{stats.orders}</b>Orders</div><div className="card"><b>₹{stats.revenue}</b>Revenue</div>
      </div>}
      {err && <p className="err">{err}</p>}
      <div className="tabs">
        <button className={tab === 'products' ? '' : 'ghost'} onClick={() => setTab('products')}>Products</button>
        <button className={tab === 'orders' ? '' : 'ghost'} onClick={() => setTab('orders')}>Orders</button>
      </div>

      {tab === 'products' && <>
        <form className="row" onSubmit={save} style={{ marginBottom: 20 }}>
          {['name', 'description', 'category', 'price', 'stock'].map((k) => (
            <input key={k} placeholder={k} aria-label={k} type={k === 'price' || k === 'stock' ? 'number' : 'text'} min="0"
              value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} required={k !== 'description' && k !== 'category'} />
          ))}
          <button>{editing ? 'Save changes' : 'Add product'}</button>
          {editing && <button type="button" className="ghost" onClick={() => { setEditing(null); setForm(empty); }}>Cancel</button>}
        </form>
        <table>
          <thead><tr><th>Name</th><th>Price</th><th>Stock</th><th></th></tr></thead>
          <tbody>{products.map((p) => (
            <tr key={p._id}><td>{p.name}</td><td>₹{p.price}</td><td>{p.stock}</td>
              <td className="row">
                <button className="ghost" onClick={() => { setEditing(p._id); setForm({ name: p.name, description: p.description, category: p.category, price: p.price, stock: p.stock }); }}>Edit</button>
                <button className="danger" onClick={() => del(p._id)}>Delete</button>
              </td></tr>
          ))}</tbody>
        </table>
      </>}

      {tab === 'orders' && (
        <table>
          <thead><tr><th>Customer</th><th>Items</th><th>Total</th><th>Status</th></tr></thead>
          <tbody>{orders.map((o) => (
            <tr key={o._id}>
              <td>{o.user?.name}<br /><span className="muted">{o.shippingAddress}</span></td>
              <td>{o.items.map((i) => `${i.name} × ${i.quantity}`).join(', ')}</td><td>₹{o.total}</td>
              <td><select value={o.status} onChange={(e) => setStatus(o._id, e.target.value)} aria-label="Order status">
                {['Pending', 'Shipped', 'Delivered', 'Cancelled'].map((s) => <option key={s}>{s}</option>)}</select></td>
            </tr>
          ))}</tbody>
        </table>
      )}
    </>
  );
}
