import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import * as api from '../api';
import { errorMessage } from '../api/client';

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    // Same rules as the backend validators
    if (Object.values(form).some((v) => !v.trim())) return setError('All fields are required.');
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError('Enter a valid email address.');
    if (form.password.length < 8) return setError('Password must be at least 8 characters.');
    setError(''); setLoading(true);
    try {
      await api.register(form);
      toast.success('Account created. Please log in.');
      navigate('/login');  // the API does not return a token on register
    } catch (err) {
      setError(errorMessage(err));  // e.g. 409 "Email is already registered."
    } finally { setLoading(false); }
  };

  return (
    <div className="card auth">
      <h1>Create account</h1>
      <form onSubmit={submit}>
        <label>First name<input value={form.firstName} onChange={set('firstName')} /></label>
        <label>Last name<input value={form.lastName} onChange={set('lastName')} /></label>
        <label>Email<input type="email" value={form.email} onChange={set('email')} /></label>
        <label>Password<input type="password" value={form.password} onChange={set('password')} /></label>
        {error && <p className="field-error" role="alert">{error}</p>}
        <button className="btn" disabled={loading}>{loading ? 'Creating…' : 'Create account'}</button>
      </form>
      <p className="hint">Already have an account? <Link to="/login">Log in</Link></p>
    </div>
  );
}
