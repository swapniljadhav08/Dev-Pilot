'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { AuthGuard } from '@/components/auth-guard';

interface OrganizationItem {
  id: string;
  name: string;
  slug: string;
}

interface OrganizationDetail {
  id: string;
  name: string;
  slug: string;
  role: string;
  memberCount: number;
}

export default function OrganizationsPage() {
  const [organizations, setOrganizations] = useState<OrganizationItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<OrganizationDetail | null>(null);
  const [form, setForm] = useState({ name: '', slug: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadOrganizations = async () => {
    setLoading(true);
    try {
      const data = await api.get<OrganizationItem[]>('/api/orgs');
      setOrganizations(data);
      if (data[0]) {
        setSelectedId(data[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load organizations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrganizations();
  }, []);

  useEffect(() => {
    if (!selectedId) {
      setDetail(null);
      return;
    }

    const loadDetail = async () => {
      try {
        const data = await api.get<OrganizationDetail>(`/api/orgs/${selectedId}`);
        setDetail(data);
      } catch {
        setDetail(null);
      }
    };

    loadDetail();
  }, [selectedId]);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await api.post('/api/orgs', form);
      setForm({ name: '', slug: '' });
      await loadOrganizations();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create organization');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AuthGuard>
      <main className="container" style={{ padding: '3rem 0', display: 'grid', gap: '1.5rem' }}>
        <section className="card" style={{ display: 'grid', gap: '1rem' }}>
          <h1 style={{ margin: 0 }}>Organizations</h1>
          <p style={{ margin: 0, color: '#cbd5e1' }}>Create organizations and inspect their membership details.</p>
          <form onSubmit={onSubmit} style={{ display: 'grid', gap: '0.75rem' }}>
            <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Organization name" required style={{ padding: '0.75rem', borderRadius: 10, border: '1px solid #475569', background: '#020617', color: '#fff' }} />
            <input value={form.slug} onChange={(event) => setForm({ ...form, slug: event.target.value })} placeholder="slug" required style={{ padding: '0.75rem', borderRadius: 10, border: '1px solid #475569', background: '#020617', color: '#fff' }} />
            <button type="submit" disabled={saving} style={{ padding: '0.8rem 1rem', borderRadius: 999, border: 'none', background: '#38bdf8', color: '#08111f', fontWeight: 700, cursor: 'pointer' }}>
              {saving ? 'Creating…' : 'Create organization'}
            </button>
          </form>
          {error && <p style={{ margin: 0, color: '#fda4af' }}>{error}</p>}
        </section>

        <section className="card" style={{ display: 'grid', gap: '1rem' }}>
          <h2 style={{ margin: 0 }}>Your organizations</h2>
          {loading ? <p style={{ margin: 0, color: '#cbd5e1' }}>Loading organizations…</p> : (
            <div style={{ display: 'grid', gap: '0.75rem' }}>
              {organizations.map((organization) => (
                <button key={organization.id} onClick={() => setSelectedId(organization.id)} style={{ textAlign: 'left', padding: '0.9rem 1rem', borderRadius: 12, border: selectedId === organization.id ? '1px solid #38bdf8' : '1px solid rgba(148, 163, 184, 0.2)', background: 'rgba(15, 23, 42, 0.7)', color: '#fff', cursor: 'pointer' }}>
                  <strong>{organization.name}</strong>
                  <div style={{ color: '#94a3b8', marginTop: '0.2rem' }}>/{organization.slug}</div>
                </button>
              ))}
            </div>
          )}
        </section>

        {detail && (
          <section className="card" style={{ display: 'grid', gap: '0.4rem' }}>
            <h3 style={{ margin: 0 }}>{detail.name}</h3>
            <p style={{ margin: 0, color: '#cbd5e1' }}>Slug: /{detail.slug}</p>
            <p style={{ margin: 0, color: '#cbd5e1' }}>Your role: {detail.role}</p>
            <p style={{ margin: 0, color: '#cbd5e1' }}>Members: {detail.memberCount}</p>
            <Link href="/projects" style={{ color: '#38bdf8' }}>View projects</Link>
          </section>
        )}
      </main>
    </AuthGuard>
  );
}
