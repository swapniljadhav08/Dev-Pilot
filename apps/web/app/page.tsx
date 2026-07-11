import Link from 'next/link';

const modules = [
  { name: 'Dashboard', href: '/dashboard' },
  { name: 'Auth', href: '/auth' },
  { name: 'Organizations', href: '/organizations' },
  { name: 'Projects', href: '/projects' },
  { name: 'Analytics', href: '/analytics' },
  { name: 'Repositories', href: '/repositories' },
  { name: 'Workspace', href: '/workspace' },
  { name: 'Notifications', href: '/notifications' },
];

export default function HomePage() {
  return (
    <main className="container" style={{ padding: '3rem 0' }}>
      <section className="card" style={{ display: 'grid', gap: '1rem' }}>
        <p style={{ margin: 0, textTransform: 'uppercase', letterSpacing: '0.2em', color: '#38bdf8' }}>
          DevPilot AI MVP Scaffold
        </p>
        <h1 style={{ margin: 0, fontSize: '2.2rem' }}>A modular monolith foundation for Phase 1 and 2.</h1>
        <p style={{ margin: 0, color: '#cbd5e1', lineHeight: 1.6 }}>
          The scaffold includes onboarding-ready auth, organization and project modules, a shared contract layer,
          and a browser shell for the future workspace experience.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
          {modules.map((module) => (
            <Link key={module.name} href={module.href} className="card" style={{ padding: '0.85rem 1rem' }}>
              {module.name}
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
