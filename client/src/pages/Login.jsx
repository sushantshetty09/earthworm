import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthShell from '../components/AuthShell';
import DemoCredentialsBadge from '../components/DemoCredentialsBadge';
import Button from '../components/ui/Button';
import ErrorBanner from '../components/ui/ErrorBanner';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ phone: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const doLogin = async (phone, password) => {
    setError('');
    setLoading(true);
    try {
      await login(phone, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    doLogin(form.phone, form.password);
  };

  const handleDemoLogin = (phone, password) => {
    setForm({ phone, password });
    doLogin(phone, password);
  };

  return (
    <AuthShell
      topRight={<DemoCredentialsBadge onUse={handleDemoLogin} loading={loading} />}
    >
      <div className="text-center mb-8">
        <div className="w-14 h-14 bg-green-500 rounded-tl-full rounded-tr-full rounded-br-full mx-auto mb-3 flex items-center justify-center text-2xl">🌿</div>
        <h1 className="text-3xl font-serif text-green-800 font-medium">FarmSense</h1>
        <p className="text-gray-500 text-sm mt-1">AI-Powered Smart Farming</p>
      </div>

      <h2 className="text-xl font-semibold text-gray-800 mb-6">Welcome back</h2>

      <ErrorBanner className="mb-5">{error}</ErrorBanner>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1.5">Phone Number</label>
          <input
            type="tel"
            value={form.phone}
            onChange={e => setForm({ ...form, phone: e.target.value })}
            placeholder="Enter your phone number"
            required
            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-green-400 transition-colors"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1.5">Password</label>
          <input
            type="password"
            value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })}
            placeholder="Enter your password"
            required
            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-green-400 transition-colors"
          />
        </div>
        <Button type="submit" size="lg" disabled={loading} className="w-full mt-2">
          {loading ? 'Signing in...' : 'Sign In'}
        </Button>
      </form>

      <p className="text-center text-sm text-gray-500 mt-5">
        New farmer?{' '}
        <Link to="/register" className="text-green-600 font-medium hover:underline">Create account</Link>
      </p>
    </AuthShell>
  );
}
