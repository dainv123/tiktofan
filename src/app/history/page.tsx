'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type Job = {
  id: string;
  status: string;
  sourceUrlInput: string;
  fbPermalink: string | null;
  createdAt: string;
  errorMessage: string | null;
};

export default function HistoryPage() {
  const [items, setItems] = useState<Job[]>([]);
  const [status, setStatus] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const q = status ? `?status=${encodeURIComponent(status)}` : '';
    fetch(`/api/v1/jobs${q}`)
      .then(async (res) => {
        if (res.status === 401) {
          window.location.href = '/login';
          return;
        }
        const data = await res.json();
        if (!res.ok) {
          setError(data.error?.message || 'Failed to load');
          return;
        }
        setItems(data.items || []);
      })
      .catch(() => setError('Failed to load'));
  }, [status]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="ui-title">History</h1>
        <p className="ui-sub">Past prepare / publish jobs.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {['', 'published', 'failed', 'ready_for_review', 'publishing'].map(
          (s) => (
            <button
              key={s || 'all'}
              type="button"
              onClick={() => setStatus(s)}
              className={`ui-btn ${
                status === s ? 'ui-btn-ghost-active' : 'ui-btn-ghost'
              }`}
            >
              {s || 'all'}
            </button>
          ),
        )}
      </div>

      {error ? <p className="ui-alert ui-alert-danger">{error}</p> : null}

      <div className="ui-table-wrap">
        <table className="ui-table">
          <thead>
            <tr>
              <th>Time</th>
              <th>Source</th>
              <th>Status</th>
              <th>FB</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td className="ui-muted whitespace-nowrap">
                  {new Date(item.createdAt).toLocaleString()}
                </td>
                <td>
                  <Link className="ui-link" href={`/jobs/${item.id}`}>
                    {truncate(item.sourceUrlInput, 48)}
                  </Link>
                </td>
                <td>
                  <span className="ui-chip">{item.status}</span>
                  {item.errorMessage ? (
                    <div className="mt-1 text-xs text-[var(--danger)]">
                      {item.errorMessage}
                    </div>
                  ) : null}
                </td>
                <td>
                  {item.fbPermalink ? (
                    <a
                      className="ui-link"
                      href={item.fbPermalink}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Open
                    </a>
                  ) : (
                    <span className="ui-muted">—</span>
                  )}
                </td>
              </tr>
            ))}
            {items.length === 0 ? (
              <tr>
                <td className="ui-muted" colSpan={4}>
                  No jobs yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function truncate(value: string, max: number) {
  return value.length > max ? `${value.slice(0, max)}…` : value;
}
