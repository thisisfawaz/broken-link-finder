'use client';

import Link from 'next/link';

export default function Blog() {
  const posts = [
    {
      title: 'The Beginner\'s Guide to Broken Link Building in 2026',
      excerpt: 'Discover how to identify broken assets on authoritative domains and successfully secure replacement backlinks for your brand.',
      date: 'July 8, 2026',
      readTime: '6 min read',
      author: 'Aria Bennett'
    },
    {
      title: 'How SSRF Attacks Exploit Web Crawlers (and How to Stop Them)',
      excerpt: 'Learn the technical mechanics behind Server-Side Request Forgery and the DNS validation policies we use to keep server resources secure.',
      date: 'June 29, 2026',
      readTime: '9 min read',
      author: 'Marcus Chen'
    },
    {
      title: '5 Common robots.txt Mistakes That Hurt Site Traversal',
      excerpt: 'A clean crawl relies on optimized robots directives. Check these frequent errors to ensure search bots can index your content correctly.',
      date: 'May 14, 2026',
      readTime: '5 min read',
      author: 'Sarah Jenkins'
    }
  ];

  return (
    <div className="container" style={{ padding: '6rem 1.5rem', maxWidth: '800px' }}>
      <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
        <span className="badge badge-info" style={{ marginBottom: '1rem' }}>Our Blog</span>
        <h1 style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>Insights & SEO Strategies</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>
          Tutorials, security guides, and masterclasses from our outreach specialists.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
        {posts.map((post, idx) => (
          <article key={idx} className="card" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', fontSize: '0.85rem', color: 'var(--text-light)', marginBottom: '0.75rem' }}>
              <span>{post.date}</span>
              <span>•</span>
              <span>{post.readTime}</span>
            </div>
            <h2 style={{ fontSize: '1.65rem', marginBottom: '0.75rem', cursor: 'pointer' }}>
              {post.title}
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '1.5rem' }}>
              {post.excerpt}
            </p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: '500', color: 'var(--text-main)' }}>
                By {post.author}
              </span>
              <span style={{ fontSize: '0.9rem', fontWeight: '600', color: 'var(--primary)' }}>
                Read Article →
              </span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
