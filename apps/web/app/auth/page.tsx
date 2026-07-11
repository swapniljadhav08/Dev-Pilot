'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, loginUser, registerUser } from '@/lib/api';

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submissionLabel = useMemo(() => (mode === 'login' ? 'Sign in' : 'Create account'), [mode]);

  useEffect(() => {
    if (api.getAccessToken()) {
      router.replace('/dashboard');
    }
  }, [router]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const result = mode === 'login'
        ? await loginUser({ email, password })
        : await registerUser({ email, password, fullName });

      api.setTokens(result.accessToken, result.refreshToken);
      router.replace('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="container" style={{ padding: '3rem 0', display: 'grid', placeItems: 'center' }}>
      <section className="card" style={{ width: 'min(480px, 100%)', display: 'grid', gap: '1rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button onClick={() => setMode('login')} style={{ flex: 1, padding: '0.75rem', borderRadius: 999, border: '1px solid #334155', background: mode === 'login' ? '#0f766e' : 'transparent', color: '#fff', cursor: 'pointer' }}>
            Login
          </button>
          <button onClick={() => setMode('register')} style={{ flex: 1, padding: '0.75rem', borderRadius: 999, border: '1px solid #334155', background: mode === 'register' ? '#0f766e' : 'transparent', color: '#fff', cursor: 'pointer' }}>
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '0.9rem' }}>
          {mode === 'register' && (
            <label style={{ display: 'grid', gap: '0.35rem' }}>
              <span>Full name</span>
              <input value={fullName} onChange={(event) => setFullName(event.target.value)} required style={{ padding: '0.75rem', borderRadius: 10, border: '1px solid #475569', background: '#020617', color: '#fff' }} />
            </label>
          )}

          <label style={{ display: 'grid', gap: '0.35rem' }}>
            <span>Email</span>
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required style={{ padding: '0.75rem', borderRadius: 10, border: '1px solid #475569', background: '#020617', color: '#fff' }} />
          </label>

          <label style={{ display: 'grid', gap: '0.35rem' }}>
            <span>Password</span>
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required style={{ padding: '0.75rem', borderRadius: 10, border: '1px solid #475569', background: '#020617', color: '#fff' }} />
          </label>

          {error && <p style={{ margin: 0, color: '#fda4af' }}>{error}</p>}

          <button type="submit" disabled={loading} style={{ padding: '0.8rem 1rem', borderRadius: 999, border: 'none', background: '#38bdf8', color: '#08111f', fontWeight: 700, cursor: 'pointer' }}>
            {loading ? 'Working…' : submissionLabel}
          </button>
        </form>
      </section>
    </main>
  );
}
