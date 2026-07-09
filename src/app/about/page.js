'use client';

import Link from 'next/link';

export default function About() {
  return (
    <div className="container" style={{ padding: '6rem 1.5rem', maxWidth: '800px' }}>
      <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
        <span className="badge badge-info" style={{ marginBottom: '1rem' }}>Our Story</span>
        <h1 style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>About Antilink</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>
          Providing high-performance link diagnostic tools to optimize site structures.
        </p>
      </div>

      <div className="card" style={{ padding: '3rem 2.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <p style={{ fontSize: '1.05rem', lineHeight: '1.7' }}>
          <strong>Antilink</strong> was founded in 2026 with a simple mission: to demystify broken link building and SEO audits. Crawling pages manually or waiting hours for enterprise suites is tedious. We built an active, high-concurrency Node.js crawler that retrieves results immediately.
        </p>
        
        <h3 style={{ marginTop: '1rem' }}>Compliance & Security</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: '1.6' }}>
          We focus heavily on craw compliance and site safety. Unlike standard script crawlers, our engine respects targets' <code>robots.txt</code> instructions, enforces concurrency limits, and runs pre-craw checks to block SSRF requests targeting local hosts or private database setups.
        </p>

        <h3 style={{ marginTop: '1rem' }}>Our Team</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: '1.6' }}>
          We are a distributed team of engineers, SEO managers, and security auditors who believe that link prospecting should be secure, compliance-focused, and fast.
        </p>

        <div style={{ marginTop: '2rem', borderTop: '1px solid var(--border-light)', paddingTop: '2rem', textAlign: 'center' }}>
          <h4 style={{ marginBottom: '1rem' }}>Ready to run your first link audit?</h4>
          <Link href="/dashboard" className="btn btn-primary">
            Launch Scan Console
          </Link>
        </div>
      </div>
    </div>
  );
}
