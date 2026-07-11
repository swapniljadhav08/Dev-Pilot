'use client';

import { useState } from 'react';
import { api } from '@/lib/api';

interface AiResponse {
  answer: string;
  context: string;
  sources: string[];
}

export function AiWorkspacePanel() {
  const [question, setQuestion] = useState('Explain the repository structure and the current implementation plan.');
  const [response, setResponse] = useState<AiResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const askQuestion = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await api.post<AiResponse>('/api/ai/chat', {
        question,
        workspacePath: '',
      });
      setResponse(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach the AI workspace endpoint');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="card" style={{ display: 'grid', gap: '1rem' }}>
      <h2 style={{ margin: 0 }}>AI workspace</h2>
      <p style={{ margin: 0, color: '#cbd5e1' }}>Ask about the current project, repository context, tests, docs, or recent changes.</p>
      <textarea value={question} onChange={(event) => setQuestion(event.target.value)} rows={4} style={{ padding: '0.8rem', borderRadius: 10, border: '1px solid #475569', background: '#020617', color: '#fff' }} />
      <button onClick={askQuestion} disabled={loading} style={{ padding: '0.8rem 1rem', borderRadius: 999, border: 'none', background: '#38bdf8', color: '#08111f', fontWeight: 700, cursor: 'pointer' }}>
        {loading ? 'Thinking…' : 'Ask DevPilot AI'}
      </button>
      {error && <p style={{ margin: 0, color: '#fda4af' }}>{error}</p>}
      {response && (
        <div style={{ display: 'grid', gap: '0.75rem' }}>
          <div className="card" style={{ padding: '1rem' }}>
            <h3 style={{ margin: '0 0 0.5rem' }}>Response</h3>
            <pre style={{ whiteSpace: 'pre-wrap', margin: 0, color: '#cbd5e1' }}>{response.answer}</pre>
          </div>
          <div className="card" style={{ padding: '1rem' }}>
            <h3 style={{ margin: '0 0 0.5rem' }}>Relevant files</h3>
            <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#cbd5e1' }}>
              {response.sources.map((source) => (
                <li key={source}>{source}</li>
              ))}
            </ul>
          </div>
          <div className="card" style={{ padding: '1rem' }}>
            <h3 style={{ margin: '0 0 0.5rem' }}>Context snapshot</h3>
            <pre style={{ whiteSpace: 'pre-wrap', margin: 0, color: '#94a3b8', fontSize: '0.85rem' }}>{response.context}</pre>
          </div>
        </div>
      )}
    </section>
  );
}
