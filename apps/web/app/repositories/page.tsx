'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { AuthGuard } from '@/components/auth-guard';

interface RepositoryConnection {
  id: string;
  provider: string;
  updatedAt: string;
  createdAt: string;
}

interface RepositoryItem {
  id: string;
  name: string;
  fullName: string;
  provider: string;
  defaultBranch: string | null;
  latestCommitSha: string | null;
  latestCommitMessage: string | null;
  openPullRequests: number | null;
  contributors: number | null;
  releases: number | null;
  lastSyncedAt: string | null;
}

interface ProjectOption {
  id: string;
  name: string;
}

export default function RepositoriesPage() {
  const [connections, setConnections] = useState<RepositoryConnection[]>([]);
  const [projects, setProjects] = useState<ProjectOption[]>([]);
  const [repositories, setRepositories] = useState<RepositoryItem[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [form, setForm] = useState({ provider: 'github', accessToken: '', repositoryId: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [connectionData, projectData] = await Promise.all([
        api.get<RepositoryConnection[]>('/api/repositories/connections'),
        api.get<ProjectOption[]>('/api/projects'),
      ]);
      setConnections(connectionData);
      setProjects(projectData);
      if (projectData[0] && !selectedProjectId) {
        setSelectedProjectId(projectData[0].id);
        const repoData = await api.get<RepositoryItem[]>(`/api/repositories/projects/${projectData[0].id}`);
        setRepositories(repoData);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load repositories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const onConnect = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await api.post('/api/repositories/connections', { provider: form.provider, accessToken: form.accessToken });
      setForm((current) => ({ ...current, accessToken: '' }));
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to connect repository provider');
    } finally {
      setSaving(false);
    }
  };

  const onLinkRepository = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const linked = await api.post<RepositoryItem>('/api/repositories/links', {
        repositoryId: form.repositoryId,
        projectId: selectedProjectId,
      });
      setRepositories((current) => [linked, ...current]);
      setForm((current) => ({ ...current, repositoryId: '' }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to link repository');
    } finally {
      setSaving(false);
    }
  };

  const loadProjectRepositories = async (projectId: string) => {
    setSelectedProjectId(projectId);
    try {
      const repoData = await api.get<RepositoryItem[]>(`/api/repositories/projects/${projectId}`);
      setRepositories(repoData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load repository data');
    }
  };

  return (
    <AuthGuard>
      <main className="container" style={{ padding: '3rem 0', display: 'grid', gap: '1.5rem' }}>
        <section className="card" style={{ display: 'grid', gap: '1rem' }}>
          <h1 style={{ margin: 0 }}>Repository integration</h1>
          <p style={{ margin: 0, color: '#cbd5e1' }}>Connect a GitHub account and link repositories to projects for lightweight visibility.</p>
          <form onSubmit={onConnect} style={{ display: 'grid', gap: '0.75rem' }}>
            <select value={form.provider} onChange={(event) => setForm({ ...form, provider: event.target.value })} style={{ padding: '0.75rem', borderRadius: 10, border: '1px solid #475569', background: '#020617', color: '#fff' }}>
              <option value="github">GitHub</option>
            </select>
            <input value={form.accessToken} onChange={(event) => setForm({ ...form, accessToken: event.target.value })} placeholder="Personal access token" style={{ padding: '0.75rem', borderRadius: 10, border: '1px solid #475569', background: '#020617', color: '#fff' }} />
            <button type="submit" disabled={saving} style={{ padding: '0.8rem 1rem', borderRadius: 999, border: 'none', background: '#38bdf8', color: '#08111f', fontWeight: 700, cursor: 'pointer' }}>
              {saving ? 'Saving…' : 'Connect provider'}
            </button>
          </form>
          {connections.length > 0 ? (
            <div style={{ color: '#cbd5e1' }}>Connected providers: {connections.map((connection) => connection.provider).join(', ')}</div>
          ) : (
            <div style={{ color: '#cbd5e1' }}>No provider connections yet.</div>
          )}
          {error && <p style={{ margin: 0, color: '#fda4af' }}>{error}</p>}
        </section>

        <section className="card" style={{ display: 'grid', gap: '1rem' }}>
          <h2 style={{ margin: 0 }}>Link repositories to a project</h2>
          <form onSubmit={onLinkRepository} style={{ display: 'grid', gap: '0.75rem' }}>
            <select value={selectedProjectId} onChange={(event) => loadProjectRepositories(event.target.value)} style={{ padding: '0.75rem', borderRadius: 10, border: '1px solid #475569', background: '#020617', color: '#fff' }}>
              <option value="">Select project</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>{project.name}</option>
              ))}
            </select>
            <input value={form.repositoryId} onChange={(event) => setForm({ ...form, repositoryId: event.target.value })} placeholder="owner/repo" style={{ padding: '0.75rem', borderRadius: 10, border: '1px solid #475569', background: '#020617', color: '#fff' }} />
            <button type="submit" disabled={saving || !selectedProjectId} style={{ padding: '0.8rem 1rem', borderRadius: 999, border: 'none', background: '#38bdf8', color: '#08111f', fontWeight: 700, cursor: 'pointer' }}>
              {saving ? 'Linking…' : 'Link repository'}
            </button>
          </form>
        </section>

        <section className="card" style={{ display: 'grid', gap: '1rem' }}>
          <h2 style={{ margin: 0 }}>Linked repositories</h2>
          {loading ? <p style={{ margin: 0, color: '#cbd5e1' }}>Loading repositories…</p> : (
            <div style={{ display: 'grid', gap: '0.75rem' }}>
              {repositories.map((repository) => (
                <div key={repository.id} style={{ padding: '0.9rem 1rem', borderRadius: 12, border: '1px solid rgba(148, 163, 184, 0.2)', background: 'rgba(15, 23, 42, 0.7)' }}>
                  <strong>{repository.fullName}</strong>
                  <div style={{ color: '#94a3b8', marginTop: '0.2rem' }}>Default branch: {repository.defaultBranch ?? 'n/a'}</div>
                  <div style={{ color: '#cbd5e1', marginTop: '0.35rem' }}>Latest commit: {repository.latestCommitMessage ?? 'No sync yet'}</div>
                  <div style={{ color: '#cbd5e1' }}>PRs: {repository.openPullRequests ?? 0} • Contributors: {repository.contributors ?? 0} • Releases: {repository.releases ?? 0}</div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </AuthGuard>
  );
}
