'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error?.message || 'Login failed');
        return;
      }
      router.push('/');
      router.refresh();
    } catch {
      setError('Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-sm">
      <h1 className="ui-title mb-2">Operator login</h1>
      <p className="ui-sub mb-6">
        Private tool — use the password from <code>.env.local</code>.
      </p>
      <form onSubmit={onSubmit} className="ui-card space-y-4">
        <label className="block">
          <span className="ui-label">Password</span>
          <input
            type="password"
            className="ui-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoFocus
          />
        </label>
        {error ? <p className="ui-alert ui-alert-danger">{error}</p> : null}
        <button
          type="submit"
          disabled={loading}
          className="ui-btn ui-btn-primary w-full"
        >
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </div>
  );
}
