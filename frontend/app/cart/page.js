'use client';
import { useState } from 'react';
import Link from 'next/link';
import { api } from '../../lib/api';
import { useApp } from '../../components/Providers';

export default function Cart() {
  const { cart, setQty, remove, clear, token, user } = useApp();
  const [address, setAddress] = useState('');
  const [msg, setMsg] = useState({ type: '', text: '' });
  const total = cart.reduce((s, x) => s + x.product.price * x.quantity, 0);

  if (!user) return <p>Please <Link href="/login"><u>log in</u></Link> to view your cart.</p>;

  async function checkout() {
    try {
      const d = await api('/orders', { method: 'POST', token, body: { shippingAddress: address, items: cart.map((x) => ({ productId: x.product._id, quantity: x.quantity })) } });
      clear();
      setMsg({ type: 'ok', text: `${d.message}. Order ID: ${d.data.orderId}` });
    } catch (e) { setMsg({ type: 'err', text: e.message }); }
  }

  return (
    <>
      <h1>Your cart</h1>
      {msg.text && <p className={msg.type}>{msg.text}</p>}
      {!cart.length ? <p className="muted">Your cart is empty. <Link href="/"><u>Browse products</u></Link>.</p> : (
        <>
          <table>
            <thead><tr><th>Product</th><th>Price</th><th>Qty</th><th></th></tr></thead>
            <tbody>
              {cart.map((x) => (
                <tr key={x.product._id}>
                  <td>{x.product.name}</td><td>₹{x.product.price}</td>
                  <td><input type="number" min="1" max={x.product.stock} style={{ width: 70 }} value={x.quantity} onChange={(e) => setQty(x.product._id, +e.target.value)} aria-label="Quantity" /></td>
                  <td><button className="ghost" onClick={() => remove(x.product._id)}>Remove</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          <h2>Total: ₹{total}</h2>
          <div className="row">
            <input placeholder="Shipping address" aria-label="Shipping address" value={address} onChange={(e) => setAddress(e.target.value)} />
            <button disabled={!address.trim()} onClick={checkout}>Place order</button>
          </div>
        </>
      )}
    </>
  );
}
