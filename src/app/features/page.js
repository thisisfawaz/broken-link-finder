'use client';

import Link from 'next/link';

export default function Features() {
  const featureList = [
    {
      title: 'High-Performance Web Crawler',
      description: 'Recursively checks public internal pages concurrently, extracting anchor text, URLs, and classifying content types (images, files, PDFs, Excel sheets, word documents, etc.).',
      icon: '🕸️'
    },
    {
      title: 'SSRF Shield Security',
      description: 'Secures your server instances against SSRF injection attacks by resolving hostnames and blocking access to private subnet IPs and local environments.',
      icon: '🛡️'
    },
    {
      title: 'Compliance Parsing',
      description: 'Strictly respect web standards including robots.txt disallow rules, avoiding crawling unauthorized areas and minimizing impact on target site resources.',
      icon: '✅'
    },
    {
      title: 'Interactive Results Dashboard',
      description: 'Review broken URLs, query, search, and sort by scope, error code, classification, or anchor text. Export reports instantly to JSON, CSV, or custom PDF layouts.',
      icon: '📊'
    },
    {
      title: 'Built-in SVG Visualizations',
      description: 'Track HTTP status breakdowns, internal vs external link compositions, and list problematic parent pages using dynamic visual charts.',
      icon: '📈'
    },
    {
      title: 'Queue & Visited Tracking',
      description: 'Stateful queue and visited caches prevent duplicate scans, infinite traversal loops, and wasteful duplicate HTTP requests.',
      icon: '🔄'
    }
  ];

  return (
    <div className="container" style={{ padding: '6rem 1.5rem' }}>
      <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
        <span className="badge badge-info" style={{ marginBottom: '1rem' }}>Core Capabilities</span>
        <h1 style={{ fontSize: '3rem', marginBottom: '1rem' }}>Designed for Modern Marketers & Devs</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem', maxWidth: '650px', margin: '0 auto' }}>
          Explore the professional-grade tools built to audit site backlinks, identify dead resources, and optimize search rankings.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem', marginBottom: '5rem' }}>
        {featureList.map((feature, idx) => (
          <div key={idx} className="card" style={{ padding: '2rem' }}>
            <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: '1rem' }}>{feature.icon}</span>
            <h3 style={{ marginBottom: '0.75rem' }}>{feature.title}</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>{feature.description}</p>
          </div>
        ))}
      </div>

      {/* CTA section */}
      <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem', background: 'linear-gradient(135deg, var(--bg-card), var(--bg-main))' }}>
        <h2>Ready to audit your target website?</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', marginTop: '0.5rem' }}>
          Initiate a fast audit and uncover broken link opportunities.
        </p>
        <Link href="/dashboard" className="btn btn-primary">
          Open Scan Console
        </Link>
      </div>
    </div>
  );
}
