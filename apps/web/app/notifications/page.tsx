'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { AuthGuard } from '@/components/auth-guard';

interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export default function NotificationsPage() {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const data = await api.get<NotificationItem[]>('/api/notifications');
      setItems(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load notifications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const markRead = async (id: string) => {
    try {
      await api.post(`/api/notifications/${id}/read`);
      await loadNotifications();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update notification');
    }
  };

  return (
    <AuthGuard>
      <main className="container" style={{ padding: '3rem 0', display: 'grid', gap: '1rem' }}>
        <section className="card" style={{ display: 'grid', gap: '1rem' }}>
          <h1 style={{ margin: 0 }}>Notifications</h1>
          <p style={{ margin: 0, color: '#cbd5e1' }}>See in-app notifications for work-item activity, repository sync updates, and generated docs.</p>
          {error && <p style={{ margin: 0, color: '#fda4af' }}>{error}</p>}
          {loading ? <p style={{ margin: 0, color: '#cbd5e1' }}>Loading notifications…</p> : (
            <div style={{ display: 'grid', gap: '0.75rem' }}>
              {items.map((item) => (
                <div key={item.id} style={{ padding: '0.9rem 1rem', borderRadius: 12, border: '1px solid rgba(148, 163, 184, 0.2)', background: 'rgba(15, 23, 42, 0.7)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem' }}>
                    <strong>{item.title}</strong>
                    {!item.read && <span style={{ color: '#38bdf8' }}>Unread</span>}
                  </div>
                  <div style={{ color: '#cbd5e1', marginTop: '0.25rem' }}>{item.message}</div>
                  <div style={{ color: '#94a3b8', marginTop: '0.25rem' }}>{item.type} • {new Date(item.createdAt).toLocaleString()}</div>
                  {!item.read && (
                    <button onClick={() => markRead(item.id)} style={{ marginTop: '0.5rem', padding: '0.6rem 0.8rem', borderRadius: 999, border: 'none', background: '#38bdf8', color: '#08111f', cursor: 'pointer' }}>
                      Mark as read
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </AuthGuard>
  );
}
