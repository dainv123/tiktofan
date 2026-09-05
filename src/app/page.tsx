'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';

const RIGHTS_COPY =
  'I have the right to publish this video to the selected Facebook Page.';

type PageConn = { id: string; pageId: string; pageName: string; isActive: boolean };

type JobResponse = {
  job: {
    id: string;
    status: string;
    captionFinal: string | null;
    captionOriginal: string | null;
    authorHandle: string | null;
    watermark: string | null;
    canonicalUrl: string | null;
    errorMessage: string | null;
    failedStage: string | null;
    fbPostId: string | null;
    fbPermalink: string | null;
  };
  asset: { previewUrl: string | null; byteSize: number } | null;
};

const IN_FLIGHT = new Set([
  'queued',
  'resolving',
  'downloading',
  'publishing',
]);

export default function PublishPage() {
  const [pages, setPages] = useState<PageConn[]>([]);
  const [pageConnectionId, setPageConnectionId] = useState('');
  const [tiktokUrl, setTiktokUrl] = useState('');
  const [rightsAttested, setRightsAttested] = useState(false);
  const [jobId, setJobId] = useState<string | null>(null);
  const [job, setJob] = useState<JobResponse['job'] | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch('/api/v1/facebook/pages')
      .then(async (res) => {
        if (res.status === 401) {
          window.location.href = '/login';
          return;
        }
        const data = await res.json();
        const list = (data.pages || []) as PageConn[];
        setPages(list);
        if (list[0]) setPageConnectionId(list[0].id);
      })
      .catch(() => undefined);
  }, []);

  const refreshJob = useCallback(async (id: string) => {
    const res = await fetch(`/api/v1/jobs/${id}`);
    if (res.status === 401) {
      window.location.href = '/login';
      return null;
    }
    const data = (await res.json()) as JobResponse;
    if (!res.ok) {
      setError(
        (data as { error?: { message?: string } }).error?.message ||
          'Failed to load job',
      );
      return null;
    }
    setJob(data.job);
    setCaption(data.job.captionFinal || data.job.captionOriginal || '');
    setPreviewUrl(data.asset?.previewUrl ?? null);
    return data.job;
  }, []);

  useEffect(() => {
    if (!jobId || !job || !IN_FLIGHT.has(job.status)) return;
    const t = setInterval(() => {
      void refreshJob(jobId);
    }, 1500);
    return () => clearInterval(t);
  }, [jobId, job, refreshJob]);

  async function onPrepare(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setJob(null);
    setPreviewUrl(null);
    try {
      const res = await fetch('/api/v1/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tiktokUrl,
          pageConnectionId: pageConnectionId || undefined,
          rightsAttested: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error?.message || 'Prepare failed');
        return;
      }
      setJobId(data.job.id);
      await refreshJob(data.job.id);
    } catch {
      setError('Prepare failed');
    } finally {
      setBusy(false);
    }
  }

  async function onPublish() {
    if (!jobId || !pageConnectionId) return;
    setBusy(true);
    setError(null);
    try {
      if (caption !== (job?.captionFinal || '')) {
        const patchRes = await fetch(`/api/v1/jobs/${jobId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ captionFinal: caption }),
        });
        if (!patchRes.ok) {
          const data = await patchRes.json();
          setError(data.error?.message || 'Could not save caption');
          return;
        }
      }
      const res = await fetch(`/api/v1/jobs/${jobId}/publish`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pageConnectionId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error?.message || 'Publish failed');
        return;
      }
      await refreshJob(jobId);
    } catch {
      setError('Publish failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="ui-title">Publish</h1>
        <p className="ui-sub">
          Paste a TikTok URL → preview → post to your Fanpage.
        </p>
      </div>

      {pages.length === 0 ? (
        <div className="ui-alert ui-alert-warn">
          No Facebook Page connected.{' '}
          <a className="ui-link" href="/settings/connections">
            Connect one
          </a>{' '}
          before publishing.
        </div>
      ) : null}

      <form onSubmit={onPrepare} className="ui-card space-y-4">
        <label className="block">
          <span className="ui-label">TikTok URL</span>
          <input
            className="ui-input"
            placeholder="https://www.tiktok.com/@user/video/…"
            value={tiktokUrl}
            onChange={(e) => setTiktokUrl(e.target.value)}
            required
          />
        </label>

        <label className="block">
          <span className="ui-label">Facebook Page</span>
          <select
            className="ui-select"
            value={pageConnectionId}
            onChange={(e) => setPageConnectionId(e.target.value)}
          >
            {pages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.pageName}
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-start gap-2 text-sm text-[var(--ink)]">
          <input
            type="checkbox"
            className="mt-1 h-4 w-4 accent-[var(--accent)]"
            checked={rightsAttested}
            onChange={(e) => setRightsAttested(e.target.checked)}
            required
          />
          <span>{RIGHTS_COPY}</span>
        </label>

        <button
          type="submit"
          disabled={busy || !rightsAttested}
          className="ui-btn ui-btn-primary"
        >
          {busy ? 'Working…' : 'Prepare'}
        </button>
      </form>

      {error ? <p className="ui-alert ui-alert-danger">{error}</p> : null}

      {job ? (
        <section className="ui-card space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="ui-chip">{job.status}</span>
            {job.watermark ? (
              <span className="ui-chip ui-chip-muted">
                watermark: {job.watermark}
              </span>
            ) : null}
            {job.authorHandle ? (
              <span className="ui-muted">@{job.authorHandle}</span>
            ) : null}
          </div>

          {job.failedStage ? (
            <p className="ui-alert ui-alert-danger">
              Failed at <strong>{job.failedStage}</strong>: {job.errorMessage}
            </p>
          ) : null}

          {previewUrl ? (
            <video
              key={previewUrl}
              src={previewUrl}
              controls
              className="max-h-[480px] w-full rounded-lg bg-black"
            />
          ) : null}

          {job.status === 'ready_for_review' ? (
            <>
              <label className="block">
                <span className="ui-label">Caption</span>
                <textarea
                  className="ui-textarea"
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                />
              </label>
              <button
                type="button"
                onClick={onPublish}
                disabled={busy || !pageConnectionId}
                className="ui-btn ui-btn-fb"
              >
                Publish to Facebook
              </button>
            </>
          ) : null}

          {job.status === 'published' ? (
            <div className="ui-alert ui-alert-ok">
              Published.{' '}
              {job.fbPermalink ? (
                <a
                  className="ui-link"
                  href={job.fbPermalink}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open on Facebook
                </a>
              ) : (
                <span>Post id: {job.fbPostId}</span>
              )}
            </div>
          ) : null}

          {job.canonicalUrl ? (
            <a
              className="ui-link text-xs"
              href={job.canonicalUrl}
              target="_blank"
              rel="noreferrer"
            >
              Source TikTok
            </a>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
