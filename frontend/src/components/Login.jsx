import { useState } from 'react';
import { supabase } from '../lib/supabase';

export default function Login() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ email: '', password: '', username: '' });
  const [msg, setMsg] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setMsg('');
    const { error } = mode === 'login'
      ? await supabase.auth.signInWithPassword({ email: form.email, password: form.password })
      : await supabase.auth.signUp({ email: form.email, password: form.password, options: { data: { username: form.username } } });
    if (error) setMsg(error.message);
    else if (mode === 'signup') setMsg('Account created! If email confirmation is on, check your inbox, then log in.');
  }

  return (
    <div className="login">
      <form onSubmit={submit}>
        <div className="logo">✈</div>
        <h1>Telegram</h1>
        <p>{mode === 'login' ? 'Please sign in to continue.' : 'Create your account.'}</p>
        {mode === 'signup' && <input placeholder="Username" value={form.username} onChange={set('username')} required />}
        <input type="email" placeholder="Email" value={form.email} onChange={set('email')} required />
        <input type="password" placeholder="Password (min 6 chars)" value={form.password} onChange={set('password')} minLength={6} required />
        <button>{mode === 'login' ? 'LOG IN' : 'SIGN UP'}</button>
        {msg && <small>{msg}</small>}
        <a onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}>
          {mode === 'login' ? 'Create new account' : 'I already have an account'}
        </a>
      </form>
    </div>
  );
}
