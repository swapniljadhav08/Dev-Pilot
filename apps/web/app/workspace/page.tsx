import { AuthGuard } from '@/components/auth-guard';
import { AiWorkspacePanel } from './ai-page';
import { DocumentationPanel } from './docs-page';

export default function WorkspacePage() {
  return (
    <AuthGuard>
      <main className="container" style={{ padding: '3rem 0', display: 'grid', gap: '1.5rem' }}>
        <section className="card" style={{ display: 'grid', gap: '1rem' }}>
          <h2 style={{ margin: 0 }}>Workspace shell</h2>
          <p style={{ margin: 0, color: '#cbd5e1' }}>Use this area to inspect the current project context, generate documentation, and maintain searchable project knowledge.</p>
        </section>
        <AiWorkspacePanel />
        <DocumentationPanel />
      </main>
    </AuthGuard>
  );
}
