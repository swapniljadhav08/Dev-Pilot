'use client';

import { useEffect, useMemo, useState } from 'react';
import { api } from '@/lib/api';
import { AuthGuard } from '@/components/auth-guard';
import { WorkItemCard } from '@/components/work-items/work-item-card';

interface ProjectOption {
  id: string;
  name: string;
}

interface WorkItem {
  id: string;
  projectId: string;
  title: string;
  description?: string;
  type: string;
  status: string;
  priority: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

const workItemTypes = ['task', 'bug', 'issue', 'story'];
const statusColumns = [
  { key: 'backlog', label: 'Backlog' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'review', label: 'Review' },
  { key: 'done', label: 'Done' },
];

const priorityOptions = ['low', 'medium', 'high'];

export default function WorkItemsPage() {
  const [projects, setProjects] = useState<ProjectOption[]>([]);
  const [items, setItems] = useState<WorkItem[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [form, setForm] = useState({ title: '', description: '', type: 'task', status: 'backlog', priority: 'medium' });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = async (projectId?: string) => {
    setLoading(true);
    try {
      const [projectData, itemData] = await Promise.all([
        api.get<ProjectOption[]>('/api/projects'),
        api.get<WorkItem[]>(projectId ? `/api/work-items/project/${projectId}` : '/api/work-items'),
      ]);
      setProjects(projectData);
      setItems(itemData);
      if (!selectedProjectId && projectData[0]) {
        setSelectedProjectId(projectData[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load work items');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedProjectId) {
      loadData(selectedProjectId);
    }
  }, [selectedProjectId]);

  const groupedItems = useMemo(() => {
    return statusColumns.reduce<Record<string, WorkItem[]>>((acc, column) => {
      acc[column.key] = items.filter((item) => item.status === column.key);
      return acc;
    }, {});
  }, [items]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = { ...form, projectId: selectedProjectId };
      if (editingId) {
        await api.put(`/api/work-items/${editingId}`, payload);
      } else {
        await api.post('/api/work-items', payload);
      }
      setForm({ title: '', description: '', type: 'task', status: 'backlog', priority: 'medium' });
      setEditingId(null);
      await loadData(selectedProjectId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save work item');
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (item: WorkItem) => {
    setEditingId(item.id);
    setForm({ title: item.title, description: item.description ?? '', type: item.type, status: item.status, priority: item.priority });
  };

  const handleStatusChange = async (item: WorkItem, status: string) => {
    try {
      await api.put(`/api/work-items/${item.id}`, { status });
      await loadData(selectedProjectId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update status');
    }
  };

  return (
    <AuthGuard>
      <main className="container" style={{ padding: '3rem 0', display: 'grid', gap: '1.5rem' }}>
        <section className="card" style={{ display: 'grid', gap: '1rem' }}>
          <h1 style={{ margin: 0 }}>Work items</h1>
          <p style={{ margin: 0, color: '#cbd5e1' }}>Create and move work items across a simple project kanban board.</p>
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            <select value={selectedProjectId} onChange={(event) => setSelectedProjectId(event.target.value)} style={{ padding: '0.75rem', borderRadius: 10, border: '1px solid #475569', background: '#020617', color: '#fff' }}>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>{project.name}</option>
              ))}
            </select>
            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '0.75rem' }}>
              <input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Work item title" required style={{ padding: '0.75rem', borderRadius: 10, border: '1px solid #475569', background: '#020617', color: '#fff' }} />
              <textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Description" rows={3} style={{ padding: '0.75rem', borderRadius: 10, border: '1px solid #475569', background: '#020617', color: '#fff' }} />
              <div style={{ display: 'grid', gap: '0.75rem', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
                <select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })} style={{ padding: '0.75rem', borderRadius: 10, border: '1px solid #475569', background: '#020617', color: '#fff' }}>
                  {workItemTypes.map((type) => <option key={type} value={type}>{type}</option>)}
                </select>
                <select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })} style={{ padding: '0.75rem', borderRadius: 10, border: '1px solid #475569', background: '#020617', color: '#fff' }}>
                  {statusColumns.map((column) => <option key={column.key} value={column.key}>{column.label}</option>)}
                </select>
                <select value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value })} style={{ padding: '0.75rem', borderRadius: 10, border: '1px solid #475569', background: '#020617', color: '#fff' }}>
                  {priorityOptions.map((priority) => <option key={priority} value={priority}>{priority}</option>)}
                </select>
              </div>
              <button type="submit" disabled={saving} style={{ padding: '0.8rem 1rem', borderRadius: 999, border: 'none', background: '#38bdf8', color: '#08111f', fontWeight: 700, cursor: 'pointer' }}>
                {saving ? 'Saving…' : editingId ? 'Update work item' : 'Create work item'}
              </button>
            </form>
            {error && <p style={{ margin: 0, color: '#fda4af' }}>{error}</p>}
          </div>
        </section>

        <section className="card" style={{ display: 'grid', gap: '1rem' }}>
          <h2 style={{ margin: 0 }}>Kanban board</h2>
          {loading ? <p style={{ margin: 0, color: '#cbd5e1' }}>Loading board…</p> : (
            <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
              {statusColumns.map((column) => (
                <div key={column.key} style={{ padding: '0.9rem', borderRadius: 14, border: '1px solid rgba(148, 163, 184, 0.2)', background: 'rgba(15, 23, 42, 0.7)' }}>
                  <h3 style={{ margin: '0 0 0.75rem' }}>{column.label}</h3>
                  <div style={{ display: 'grid', gap: '0.75rem' }}>
                    {groupedItems[column.key]?.map((item) => (
                      <WorkItemCard
                        key={item.id}
                        item={item}
                        onEdit={() => startEdit(item)}
                        onStatusChange={(status) => handleStatusChange(item, status)}
                      />
                    ))}
                    {!groupedItems[column.key]?.length && <p style={{ margin: 0, color: '#94a3b8' }}>No work items.</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </AuthGuard>
  );
}
