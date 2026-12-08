'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

type PageConn = {
  id: string;
  pageId: string;
  pageName: string;
  isActive: boolean;
};

function ConnectionsInner() {
  const search = useSearchParams();
  const [pages, setPages] = useState<PageConn[]>([]);
  const [error, setError] = useState<string | null>(null);
  const connected = search.get('connected');
  const oauthError = search.get('error');

  async function load() {
    const res = await fetch('/api/v1/facebook/pages');
    if (res.status === 401) {
      window.location.href = '/login';
      return;
    }
    const data = await res.json();
    if (!res.ok) {
      setError(data.error?.message || 'Failed to load pages');
      return;
    }
    setPages(data.pages || []);
  }

  useEffect(() => {
    void load();
  }, []);

  async function disconnect(id: string) {
    const res = await fetch(
      `/api/v1/facebook/pages?connectionId=${encodeURIComponent(id)}`,
      { method: 'DELETE' },
    );
    if (!res.ok) {
      const data = await res.json();
      setError(data.error?.message || 'Disconnect failed');
      return;
    }
    await load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="ui-title">Facebook connections</h1>
        <p className="ui-sub">
          Connect a Fanpage you manage. Requires Meta App credentials in env.
        </p>
      </div>

      {connected ? (
        <p className="ui-alert ui-alert-ok">Pages connected successfully.</p>
      ) : null}
      {oauthError ? (
        <p className="ui-alert ui-alert-danger">
          OAuth error: {decodeURIComponent(oauthError)}
        </p>
      ) : null}
      {error ? <p className="ui-alert ui-alert-danger">{error}</p> : null}

      <a href="/api/v1/facebook/oauth/start" className="ui-btn ui-btn-fb">
        Connect Facebook
      </a>

      <ul className="ui-card divide-y divide-[var(--line)] !p-0 overflow-hidden">
        {pages.map((p) => (
          <li
            key={p.id}
            className="flex items-center justify-between gap-4 px-4 py-3 text-sm"
          >
            <div>
              <div className="font-semibold text-[var(--ink)]">{p.pageName}</div>
              <div className="ui-muted text-xs">
                {p.pageId} · {p.isActive ? 'active' : 'inactive'}
              </div>
            </div>
            <button
              type="button"
              className="ui-link text-[var(--danger)]"
              onClick={() => void disconnect(p.id)}
            >
              Disconnect
            </button>
          </li>
        ))}
        {pages.length === 0 ? (
          <li className="ui-muted px-4 py-6 text-sm">No pages yet.</li>
        ) : null}
      </ul>
    </div>
  );
}

export default function ConnectionsPage() {
  return (
    <Suspense fallback={<p className="ui-muted text-sm">Loading…</p>}>
      <ConnectionsInner />
    </Suspense>
  );
}
