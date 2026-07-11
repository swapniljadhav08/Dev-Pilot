'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { AuthGuard } from '@/components/auth-guard';

interface AnalyticsResponse {
  totalProjects: number;
  activeProjects: number;
  archivedProjects: number;
  totalWorkItems: number;
  completionRatio: number;
  recentEvents: string[];
}

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const result = await api.get<AnalyticsResponse>('/api/analytics');
        setData(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to load analytics');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  return (
    <AuthGuard>
      <main className="container" style={{ padding: '3rem 0', display: 'grid', gap: '1rem' }}>
        <section className="card" style={{ display: 'grid', gap: '1rem' }}>
          <h1 style={{ margin: 0 }}>Analytics</h1>
          <p style={{ margin: 0, color: '#cbd5e1' }}>Track project, work-item, repository, and AI activity with lightweight rollups and event history.</p>
          {error && <p style={{ margin: 0, color: '#fda4af' }}>{error}</p>}
          {loading ? <p style={{ margin: 0, color: '#cbd5e1' }}>Loading analytics…</p> : data ? (
            <div style={{ display: 'grid', gap: '1rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
                <div className="card" style={{ padding: '1rem' }}>
                  <div style={{ color: '#94a3b8' }}>Projects</div>
                  <div style={{ fontSize: '1.7rem', fontWeight: 700 }}>{data.totalProjects}</div>
                </div>
                <div className="card" style={{ padding: '1rem' }}>
                  <div style={{ color: '#94a3b8' }}>Active projects</div>
                  <div style={{ fontSize: '1.7rem', fontWeight: 700 }}>{data.activeProjects}</div>
                </div>
                <div className="card" style={{ padding: '1rem' }}>
                  <div style={{ color: '#94a3b8' }}>Archived projects</div>
                  <div style={{ fontSize: '1.7rem', fontWeight: 700 }}>{data.archivedProjects}</div>
                </div>
                <div className="card" style={{ padding: '1rem' }}>
                  <div style={{ color: '#94a3b8' }}>Work items</div>
                  <div style={{ fontSize: '1.7rem', fontWeight: 700 }}>{data.totalWorkItems}</div>
                </div>
              </div>
              <div className="card" style={{ padding: '1rem' }}>
                <h3 style={{ margin: '0 0 0.5rem' }}>Completion ratio</h3>
                <div style={{ color: '#cbd5e1' }}>{data.completionRatio}%</div>
              </div>
              <div className="card" style={{ padding: '1rem' }}>
                <h3 style={{ margin: '0 0 0.5rem' }}>Recent events</h3>
                <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#cbd5e1' }}>
                  {data.recentEvents.map((event) => <li key={event}>{event}</li>)}
                </ul>
              </div>
            </div>
          ) : null}
        </section>
      </main>
    </AuthGuard>
  );
}
