'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { AuthGuard } from '@/components/auth-guard';

interface ProjectItem {
  id: string;
  name: string;
  description: string;
  organizationId: string;
  organizationName: string;
  role: string;
}

interface OrganizationOption {
  id: string;
  name: string;
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [organizations, setOrganizations] = useState<OrganizationOption[]>([]);
  const [form, setForm] = useState({ name: '', description: '', organizationId: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [projectData, orgData] = await Promise.all([
        api.get<ProjectItem[]>('/api/projects'),
        api.get<OrganizationOption[]>('/api/orgs'),
      ]);
      setProjects(projectData);
      setOrganizations(orgData);
      if (orgData[0] && !form.organizationId) {
        setForm((current) => ({ ...current, organizationId: orgData[0].id }));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await api.post('/api/projects', form);
      setForm({ name: '', description: '', organizationId: organizations[0]?.id ?? '' });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create project');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AuthGuard>
      <main className="container" style={{ padding: '3rem 0', display: 'grid', gap: '1.5rem' }}>
        <section className="card" style={{ display: 'grid', gap: '1rem' }}>
          <h1 style={{ margin: 0 }}>Projects</h1>
          <p style={{ margin: 0, color: '#cbd5e1' }}>Create projects inside an organization and review their details.</p>
          <form onSubmit={onSubmit} style={{ display: 'grid', gap: '0.75rem' }}>
            <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Project name" required style={{ padding: '0.75rem', borderRadius: 10, border: '1px solid #475569', background: '#020617', color: '#fff' }} />
            <textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Project description" rows={3} style={{ padding: '0.75rem', borderRadius: 10, border: '1px solid #475569', background: '#020617', color: '#fff' }} />
            <select value={form.organizationId} onChange={(event) => setForm({ ...form, organizationId: event.target.value })} required style={{ padding: '0.75rem', borderRadius: 10, border: '1px solid #475569', background: '#020617', color: '#fff' }}>
              <option value="">Select organization</option>
              {organizations.map((organization) => (
                <option key={organization.id} value={organization.id}>{organization.name}</option>
              ))}
            </select>
            <button type="submit" disabled={saving} style={{ padding: '0.8rem 1rem', borderRadius: 999, border: 'none', background: '#38bdf8', color: '#08111f', fontWeight: 700, cursor: 'pointer' }}>
              {saving ? 'Creating…' : 'Create project'}
            </button>
          </form>
          {error && <p style={{ margin: 0, color: '#fda4af' }}>{error}</p>}
        </section>

        <section className="card" style={{ display: 'grid', gap: '1rem' }}>
          <h2 style={{ margin: 0 }}>Projects</h2>
          {loading ? <p style={{ margin: 0, color: '#cbd5e1' }}>Loading projects…</p> : (
            <div style={{ display: 'grid', gap: '0.75rem' }}>
              {projects.map((project) => (
                <div key={project.id} style={{ padding: '0.9rem 1rem', borderRadius: 12, border: '1px solid rgba(148, 163, 184, 0.2)', background: 'rgba(15, 23, 42, 0.7)' }}>
                  <strong>{project.name}</strong>
                  <div style={{ color: '#94a3b8', marginTop: '0.2rem' }}>{project.description || 'No description yet.'}</div>
                  <div style={{ color: '#cbd5e1', marginTop: '0.35rem' }}>Organization: {project.organizationName}</div>
                  <div style={{ color: '#cbd5e1' }}>Role: {project.role}</div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card" style={{ display: 'grid', gap: '0.4rem' }}>
          <h3 style={{ margin: 0 }}>Need more structure?</h3>
          <p style={{ margin: 0, color: '#cbd5e1' }}>Use this area to add backlog, board, and roadmap views next.</p>
          <Link href="/organizations" style={{ color: '#38bdf8' }}>Go back to organizations</Link>
        </section>
      </main>
    </AuthGuard>
  );
}
