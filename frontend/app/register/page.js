'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '../../lib/api';
import { useApp } from '../../components/Providers';

export default function Page() {
  const { login } = useApp();
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');

  async function submit(e) {
    e.preventDefault();
    try {
      const d = await api('/users/register', { method: 'POST', body: { name, email, password } });
      login(d.data);
      router.push(d.data.user.role === 'admin' ? '/admin' : '/');
    } catch (x) { setErr(x.message); }
  }

  return (
    <>
      <h1>Sign up</h1>
      <form className="stack" onSubmit={submit}>
        <input placeholder="Full name" aria-label="Full name" value={name} onChange={(e) => setName(e.target.value)} required />
        <input type="email" placeholder="Email" aria-label="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input type="password" placeholder="Password (min 6 characters)" aria-label="Password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} required />
        {err && <p className="err">{err}</p>}
        <button>Sign up</button>
      </form>
    </>
  );
}
