'use client';

interface WorkItemCardProps {
  item: {
    id: string;
    title: string;
    description?: string;
    type: string;
    status: string;
    priority: string;
  };
  onEdit: () => void;
  onStatusChange: (status: string) => void;
}

const statusColumns = [
  { key: 'backlog', label: 'Backlog' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'review', label: 'Review' },
  { key: 'done', label: 'Done' },
];

export function WorkItemCard({ item, onEdit, onStatusChange }: WorkItemCardProps) {
  return (
    <div style={{ padding: '0.75rem', borderRadius: 12, border: '1px solid rgba(148, 163, 184, 0.2)', background: '#020617' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', alignItems: 'center' }}>
        <strong>{item.title}</strong>
        <span style={{ textTransform: 'uppercase', color: '#38bdf8', fontSize: '0.8rem' }}>{item.type}</span>
      </div>
      <p style={{ margin: '0.35rem 0 0.5rem', color: '#cbd5e1', fontSize: '0.95rem' }}>{item.description || 'No description provided.'}</p>
      <div style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Priority: {item.priority}</div>
      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
        <button onClick={onEdit} style={{ padding: '0.45rem 0.7rem', borderRadius: 999, border: '1px solid #38bdf8', background: 'transparent', color: '#fff', cursor: 'pointer' }}>Edit</button>
        <select value={item.status} onChange={(event) => onStatusChange(event.target.value)} style={{ padding: '0.45rem 0.6rem', borderRadius: 999, border: '1px solid #475569', background: '#020617', color: '#fff' }}>
          {statusColumns.map((option) => <option key={option.key} value={option.key}>{option.label}</option>)}
        </select>
      </div>
    </div>
  );
}
