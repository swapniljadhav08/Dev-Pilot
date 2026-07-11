import Link from 'next/link';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div>
      <nav style={{ borderBottom: '1px solid rgba(148, 163, 184, 0.2)', background: 'rgba(2, 6, 23, 0.8)' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 0' }}>
          <Link href="/dashboard" style={{ fontWeight: 700 }}>DevPilot Dashboard</Link>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <Link href="/projects">Projects</Link>
            <Link href="/organizations">Organizations</Link>
          </div>
        </div>
      </nav>
      {children}
    </div>
  );
}
