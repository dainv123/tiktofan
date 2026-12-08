'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

export default function JobDetailPage() {
  const params = useParams<{ id: string }>();
  const [data, setData] = useState<{
    job: {
      id: string;
      status: string;
      sourceUrlInput: string;
      canonicalUrl: string | null;
      captionOriginal: string | null;
      captionFinal: string | null;
      errorMessage: string | null;
      failedStage: string | null;
      fbPostId: string | null;
      fbPermalink: string | null;
      providerName: string | null;
      watermark: string | null;
    };
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!params.id) return;
    fetch(`/api/v1/jobs/${params.id}`)
      .then(async (res) => {
        if (res.status === 401) {
          window.location.href = '/login';
          return;
        }
        const json = await res.json();
        if (!res.ok) {
          setError(json.error?.message || 'Not found');
          return;
        }
        setData(json);
      })
      .catch(() => setError('Failed to load'));
  }, [params.id]);

  if (error) {
    return <p className="ui-alert ui-alert-danger">{error}</p>;
  }
  if (!data) {
    return <p className="ui-muted text-sm">Loading…</p>;
  }

  const { job } = data;

  return (
    <div className="space-y-4">
      <Link href="/history" className="ui-link text-sm">
        ← History
      </Link>
      <h1 className="ui-title">Job {job.id.slice(0, 8)}</h1>
      <dl className="ui-card grid gap-3 text-sm">
        <Row label="Status" value={<span className="ui-chip">{job.status}</span>} />
        <Row label="Source" value={job.sourceUrlInput} />
        <Row label="Canonical" value={job.canonicalUrl || '—'} />
        <Row label="Provider" value={job.providerName || '—'} />
        <Row label="Watermark" value={job.watermark || '—'} />
        <Row label="Caption original" value={job.captionOriginal || '—'} />
        <Row label="Caption final" value={job.captionFinal || '—'} />
        <Row label="Failed stage" value={job.failedStage || '—'} />
        <Row label="Error" value={job.errorMessage || '—'} />
        <Row label="FB post id" value={job.fbPostId || '—'} />
        <Row
          label="FB link"
          value={
            job.fbPermalink ? (
              <a
                className="ui-link"
                href={job.fbPermalink}
                target="_blank"
                rel="noreferrer"
              >
                Open
              </a>
            ) : (
              '—'
            )
          }
        />
      </dl>
    </div>
  );
}

function Row({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
        {label}
      </dt>
      <dd className="mt-1 break-all text-[var(--ink)]">{value}</dd>
    </div>
  );
}
