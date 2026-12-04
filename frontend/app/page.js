'use client';
import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { useApp } from '../components/Providers';

const TILES = ['#ffd43b', '#9be7c4', '#ffb4a2', '#b8c4ff', '#f4a6e0'];
const tileFor = (s = '') => TILES[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % TILES.length];

export default function Shop() {
  const { add, user } = useApp();
  const [items, setItems] = useState([]);
  const [cats, setCats] = useState([]);
  const [cat, setCat] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [msg, setMsg] = useState('');
  const [toast, setToast] = useState('');

  useEffect(() => {
    api('/products?limit=50').then((d) => setCats([...new Set(d.data.map((p) => p.category).filter(Boolean))])).catch(() => {});
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      api(`/products?page=${page}&limit=9&search=${encodeURIComponent(search)}&category=${encodeURIComponent(cat)}`)
        .then((d) => { setItems(d.data); setPages(d.pagination.pages || 1); setMsg(''); })
        .catch((e) => setMsg(e.message));
    }, 250);
    return () => clearTimeout(t);
  }, [search, page, cat]);

  function addToCart(p) {
    if (!user) { setToast('Log in to add items to your cart'); } else { add(p); setToast(`${p.name} added to your cart`); }
    setTimeout(() => setToast(''), 2200);
  }

  return (
    <>
      <section className="hero">
        <h1>Good gear for the desk you actually use.</h1>
        <p>Keyboards, audio and everyday accessories. Real stock counts, fast checkout, easy returns on pending orders.</p>
        <input className="search" placeholder="Search products" aria-label="Search products" value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
      </section>

      <div className="chips" role="group" aria-label="Filter by category">
        {['', ...cats].map((c) => (
          <button key={c || 'all'} className={`chip ${cat === c ? 'on' : ''}`} onClick={() => { setCat(c); setPage(1); }}>{c || 'All'}</button>
        ))}
      </div>

      {msg && <p className="err">{msg}</p>}
      {!msg && !items.length && <p className="empty">Nothing matches that search. Try a different word or clear the category.</p>}

      <div className="grid">
        {items.map((p) => (
          <article className="product" key={p._id}>
            <div className="tile" style={{ background: tileFor(p.category) }} aria-hidden="true">{p.name.charAt(0)}</div>
            <div className="pbody">
              <span className="muted">{p.category}</span>
              <h3>{p.name}</h3>
              <p className="desc">{p.description}</p>
              <div className="pfoot">
                <span className="price">₹{p.price.toLocaleString('en-IN')}</span>
                <span className={`stock ${p.stock <= 5 ? 'low' : ''}`}>{p.stock ? (p.stock <= 5 ? `Only ${p.stock} left` : 'In stock') : 'Sold out'}</span>
              </div>
              {user?.role !== 'admin' && <button disabled={!p.stock} onClick={() => addToCart(p)}>{p.stock ? 'Add to cart' : 'Sold out'}</button>}
            </div>
          </article>
        ))}
      </div>

      {pages > 1 && (
        <div className="pager">
          <button className="ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span>Page {page} of {pages}</span>
          <button className="ghost" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}
      {toast && <div className="toast" role="status">{toast}</div>}
    </>
  );
}
