'use client';

import { useState } from 'react';
import { api } from '@/lib/api';

interface DocumentationResponse {
  readme: string;
  apiDoc: string;
  architecture: string;
  classDoc: string;
  methodDoc: string;
  decision: string;
  searchHits: string[];
}

export function DocumentationPanel() {
  const [payload, setPayload] = useState({
    projectName: 'DevPilot AI',
    description: 'A modular monolith foundation for planning, implementation, and delivery.',
    moduleName: 'Documentation Hub',
    endpointSummary: 'Generates README, architecture notes, API docs, and decision pages for projects.',
    className: 'DocumentationService',
    classPurpose: 'Produces lightweight documentation assets for the workspace.',
    methodName: 'generateReadme',
    methodBehavior: 'Creates a concise README based on a project name and description.',
    decisionTitle: 'Local-first docs store',
    decisionRationale: 'Keep generated documentation local and queryable without external services.',
    query: 'architecture',
  });
  const [docs, setDocs] = useState<DocumentationResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateDocs = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await api.post<DocumentationResponse>('/api/docs/generate', payload);
      setDocs(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate documentation');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="card" style={{ display: 'grid', gap: '1rem' }}>
      <h2 style={{ margin: 0 }}>Documentation hub</h2>
      <p style={{ margin: 0, color: '#cbd5e1' }}>Generate README content, API notes, architecture pages, and searchable project knowledge from the current workspace context.</p>
      <div style={{ display: 'grid', gap: '0.75rem' }}>
        {Object.entries(payload).map(([key, value]) => (
          <input
            key={key}
            value={value}
            onChange={(event) => setPayload((current) => ({ ...current, [key]: event.target.value }))}
            placeholder={key}
            style={{ padding: '0.75rem', borderRadius: 10, border: '1px solid #475569', background: '#020617', color: '#fff' }}
          />
        ))}
      </div>
      <button onClick={generateDocs} disabled={loading} style={{ padding: '0.8rem 1rem', borderRadius: 999, border: 'none', background: '#38bdf8', color: '#08111f', fontWeight: 700, cursor: 'pointer' }}>
        {loading ? 'Generating…' : 'Generate docs'}
      </button>
      {error && <p style={{ margin: 0, color: '#fda4af' }}>{error}</p>}
      {docs && (
        <div style={{ display: 'grid', gap: '0.75rem' }}>
          <div className="card" style={{ padding: '1rem' }}>
            <h3 style={{ margin: '0 0 0.5rem' }}>Search hits</h3>
            <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#cbd5e1' }}>
              {docs.searchHits.map((hit) => (
                <li key={hit}>{hit}</li>
              ))}
            </ul>
          </div>
          <div className="card" style={{ padding: '1rem' }}>
            <h3 style={{ margin: '0 0 0.5rem' }}>README</h3>
            <pre style={{ whiteSpace: 'pre-wrap', margin: 0, color: '#cbd5e1' }}>{docs.readme}</pre>
          </div>
          <div className="card" style={{ padding: '1rem' }}>
            <h3 style={{ margin: '0 0 0.5rem' }}>Architecture notes</h3>
            <pre style={{ whiteSpace: 'pre-wrap', margin: 0, color: '#cbd5e1' }}>{docs.architecture}</pre>
          </div>
          <div className="card" style={{ padding: '1rem' }}>
            <h3 style={{ margin: '0 0 0.5rem' }}>API documentation</h3>
            <pre style={{ whiteSpace: 'pre-wrap', margin: 0, color: '#cbd5e1' }}>{docs.apiDoc}</pre>
          </div>
          <div className="card" style={{ padding: '1rem' }}>
            <h3 style={{ margin: '0 0 0.5rem' }}>Design decision</h3>
            <pre style={{ whiteSpace: 'pre-wrap', margin: 0, color: '#cbd5e1' }}>{docs.decision}</pre>
          </div>
        </div>
      )}
    </section>
  );
}
