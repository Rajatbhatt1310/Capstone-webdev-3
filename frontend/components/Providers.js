'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import Link from 'next/link';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

export default function Providers({ children }) {
  const [auth, setAuth] = useState({ token: null, user: null });
  const [cart, setCart] = useState([]); // [{ product, quantity }]
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      setAuth(JSON.parse(localStorage.getItem('auth')) || { token: null, user: null });
      setCart(JSON.parse(localStorage.getItem('cart')) || []);
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => { if (ready) localStorage.setItem('cart', JSON.stringify(cart)); }, [cart, ready]);

  const login = (data) => { setAuth(data); localStorage.setItem('auth', JSON.stringify(data)); };
  const logout = () => { setAuth({ token: null, user: null }); setCart([]); localStorage.removeItem('auth'); };
  const add = (product) => setCart((c) => {
    const i = c.find((x) => x.product._id === product._id);
    if (i) return c.map((x) => (x === i ? { ...x, quantity: Math.min(x.quantity + 1, product.stock) } : x));
    return [...c, { product, quantity: 1 }];
  });
  const setQty = (id, q) => setCart((c) => c.map((x) => (x.product._id === id ? { ...x, quantity: Math.max(1, q) } : x)));
  const remove = (id) => setCart((c) => c.filter((x) => x.product._id !== id));
  const clear = () => setCart([]);
  const count = cart.reduce((s, x) => s + x.quantity, 0);

  return (
    <Ctx.Provider value={{ ...auth, ready, login, logout, cart, add, setQty, remove, clear }}>
      <header className="bar">
        <div className="bar-in">
          <Link href="/" className="brand"><span className="dot" />shopsphere</Link>
          <nav>
            <Link href="/">Shop</Link>
            {auth.user?.role === 'customer' && <><Link href="/orders">My orders</Link><Link href="/cart" className="cartlink">Cart{count > 0 && <span className="pill">{count}</span>}</Link></>}
            {auth.user?.role === 'admin' && <Link href="/admin">Dashboard</Link>}
            {auth.user ? <button className="ghost sm" onClick={logout}>Log out</button>
              : <><Link href="/login">Log in</Link><Link href="/register" className="btn sm">Sign up</Link></>}
          </nav>
        </div>
      </header>
      <main>{children}</main>
    </Ctx.Provider>
  );
}
