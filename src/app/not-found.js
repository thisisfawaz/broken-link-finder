'use client';

import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="container" style={{ padding: '8rem 1.5rem', textAlign: 'center' }}>
      <div className="badge badge-danger" style={{ marginBottom: '1.5rem', fontSize: '1.1rem', padding: '0.4rem 1rem' }}>
        404 Not Found
      </div>
      <h1 style={{ fontSize: '3.5rem', marginBottom: '1rem', fontFamily: 'var(--font-display)' }}>
        Did We Crawl a Dead Link?
      </h1>
      <p style={{ color: 'var(--text-muted)', fontSize: '1.25rem', maxWidth: '550px', margin: '0 auto 2.5rem' }}>
        The page you are looking for doesn't exist or was moved. Unlike broken backlinks on your target sites, we can fix this one instantly.
      </p>
      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
        <Link href="/" className="btn btn-primary">
          Back to Home
        </Link>
        <Link href="/dashboard" className="btn btn-secondary">
          Open Console
        </Link>
      </div>
    </div>
  );
}
