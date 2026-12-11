import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Logo from '../components/Logo.jsx';
import { Button, Field } from '../components/ui.jsx';
import { WakeBanner } from '../components/Layout.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { errorMessage } from '../api/client.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.1fr]">
      <WakeBanner />
      <div className="relative hidden p-4 lg:block">
        <img src="/img3.jpeg" alt="" className="h-full w-full rounded-lg object-cover" />
      </div>
      <main className="flex items-start justify-center px-4 py-8 sm:items-center sm:py-12">
        <div className="w-full max-w-sm">
          <Link to="/" aria-label="EARTHWORM home"><Logo /></Link>
          <h1 className="mt-10 font-display text-3xl font-semibold text-stone-900 sm:text-4xl">{title}</h1>
          <p className="mt-2 text-stone-600">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <p className="mt-8 text-center text-stone-600">{footer}</p>
        </div>
      </main>
    </div>
  );
}

function useAuthForm(initial, validateFn, submitFn) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  const bind = (name) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (e) => setValues((v) => ({ ...v, [name]: e.target.value })),
  });

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = validateFn(values);
    setErrors(found);
    setFormError('');
    if (Object.keys(found).length) return;
    setLoading(true);
    try {
      await submitFn(values);
    } catch (err) {
      setFormError(errorMessage(err));
      setLoading(false);
    }
  };

  return { bind, onSubmit, loading, formError };
}

const FormError = ({ message }) =>
  message ? <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-800 ring-1 ring-red-200">{message}</p> : null;

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const form = useAuthForm(
    { email: '', password: '' },
    (v) => ({
      ...(!EMAIL_RE.test(v.email.trim()) && { email: 'Please enter a valid email address' }),
      ...(!v.password && { password: 'Please enter your password' }),
    }),
    async (v) => {
      await login(v.email.trim(), v.password);
      navigate(location.state?.from || '/dashboard', { replace: true });
    },
  );

  return (
    <AuthShell title="Log in" subtitle="Good to see you again."
      footer={<>New here? <Link to="/register" className="font-semibold text-forest-700 underline-offset-4 hover:underline">Create an account</Link></>}>
      <form onSubmit={form.onSubmit} className="space-y-5" noValidate>
        <FormError message={form.formError} />
        <Field label="Email" id="email" type="email" autoComplete="email" inputMode="email" placeholder="you@example.com" {...form.bind('email')} />
        <Field label="Password" id="password" type="password" autoComplete="current-password" {...form.bind('password')} />
        <Button type="submit" className="w-full" loading={form.loading}>Log in</Button>
      </form>
    </AuthShell>
  );
}

export function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const form = useAuthForm(
    { name: '', email: '', password: '' },
    (v) => ({
      ...(v.name.trim().length < 2 && { name: 'Please enter your name' }),
      ...(!EMAIL_RE.test(v.email.trim()) && { email: 'Please enter a valid email address' }),
      ...(v.password.length < 6 && { password: 'Use at least 6 characters' }),
    }),
    async (v) => {
      await register(v.name.trim(), v.email.trim(), v.password);
      navigate('/scan', { replace: true });
    },
  );

  return (
    <AuthShell title="Create an account" subtitle="We only need your name, an email and a password."
      footer={<>Already have an account? <Link to="/login" className="font-semibold text-forest-700 underline-offset-4 hover:underline">Log in</Link></>}>
      <form onSubmit={form.onSubmit} className="space-y-5" noValidate>
        <FormError message={form.formError} />
        <Field label="Your name" id="name" autoComplete="name" placeholder="Ravi Kumar" {...form.bind('name')} />
        <Field label="Email" id="email" type="email" autoComplete="email" inputMode="email" placeholder="you@example.com" {...form.bind('email')} />
        <Field label="Password" id="password" type="password" autoComplete="new-password" hint="At least 6 characters" {...form.bind('password')} />
        <Button type="submit" className="w-full" loading={form.loading}>Create account</Button>
      </form>
    </AuthShell>
  );
}
