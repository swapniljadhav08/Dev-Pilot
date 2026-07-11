'use client';

import { useEffect, useState } from 'react';
import { api, fetchCurrentUser, fetchHealth } from '@/lib/api';

interface DashboardState {
  health: { status: string; service: string } | null;
  user: { id: string; email: string; fullName: string } | null;
  error: string | null;
  loading: boolean;
}

export default function DashboardPage() {
  const [state, setState] = useState<DashboardState>({
    health: null,
    user: null,
    error: null,
    loading: true,
  });

  useEffect(() => {
    const load = async () => {
      try {
        const [health, user] = await Promise.all([fetchHealth(), fetchCurrentUser()]);
        setState({ health, user, error: null, loading: false });
      } catch (error) {
        setState({ health: null, user: null, error: error instanceof Error ? error.message : 'Unable to load dashboard', loading: false });
      }
    };

    load();
  }, []);

  const handleLogout = () => {
    api.clearTokens();
    window.location.href = '/auth';
  };

  return (
    <main className="container" style={{ padding: '3rem 0' }}>
      <section className="card" style={{ display: 'grid', gap: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
          <div>
            <p style={{ margin: 0, textTransform: 'uppercase', letterSpacing: '0.2em', color: '#38bdf8' }}>Dashboard</p>
            <h1 style={{ margin: 0 }}>Backend-connected workspace</h1>
          </div>
          <button onClick={handleLogout} style={{ padding: '0.75rem 1rem', borderRadius: 999, border: '1px solid #38bdf8', background: 'transparent', color: '#fff', cursor: 'pointer' }}>
            Logout
          </button>
        </div>

        {state.loading && <p style={{ margin: 0, color: '#cbd5e1' }}>Loading backend data…</p>}
        {state.error && <p style={{ margin: 0, color: '#fda4af' }}>{state.error}</p>}

        {!state.loading && !state.error && (
          <div style={{ display: 'grid', gap: '1rem' }}>
            <div className="card" style={{ padding: '1rem' }}>
              <h3 style={{ margin: '0 0 0.5rem' }}>System health</h3>
              <p style={{ margin: 0, color: '#cbd5e1' }}>{state.health?.service ?? 'Unknown service'} — {state.health?.status ?? 'Unknown'}</p>
            </div>
            <div className="card" style={{ padding: '1rem' }}>
              <h3 style={{ margin: '0 0 0.5rem' }}>Authenticated user</h3>
              <p style={{ margin: 0, color: '#cbd5e1' }}>{state.user?.fullName ?? 'Unknown user'}</p>
              <p style={{ margin: '0.25rem 0 0', color: '#94a3b8' }}>{state.user?.email ?? 'No email available'}</p>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
