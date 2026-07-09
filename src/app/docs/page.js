'use client';

export default function Docs() {
  const sections = [
    {
      title: 'Introduction',
      content: 'Antilink helps you search domains for dead internal and external resources. By crawling pages recursively, checking their responses and isolating bad links, you can build outreach profiles to acquire high quality links.'
    },
    {
      title: 'Crawler Parameters',
      content: 'When launching scans in the console, you specify the target URL and maximum pages. The scanner will check robots.txt, ensure that target hostname does not resolve to private networks, and extract and validate found hrefs and asset links.'
    },
    {
      title: 'SSRF & Safety Guardrails',
      content: 'To prevent Server-Side Request Forgery, our backend engine performs a double check: it parses the input URL host and does a DNS query before scanning. Any IP resolving to loopback ranges (127.0.0.0/8), local subnets (10.0.0.0/8, 192.168.0.0/16, 172.16.0.0/12) or IPv6 local interfaces is blocked.'
    },
    {
      title: 'Public API Specification',
      content: 'Integrate scanning tools directly into your CLI, Slack channels, or workflows: \n\nPOST /api/scan \nBody: { "url": "https://example.com", "limit": 100 } \nReturns: { "scanId": "uuid", "status": "started" } \n\nGET /api/scan/status?scanId=uuid \nReturns: Current crawl metadata and broken links list.'
    }
  ];

  return (
    <div className="container" style={{ padding: '6rem 1.5rem', display: 'grid', gridTemplateColumns: '250px 1fr', gap: '3rem' }}>
      {/* Sidebar */}
      <aside style={{ position: 'sticky', top: '6rem', height: 'fit-content' }}>
        <h4 style={{ textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '0.05em', color: 'var(--text-muted)', marginBottom: '1rem' }}>
          Documentation
        </h4>
        <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.95rem' }}>
          {sections.map((sec, idx) => (
            <li key={idx}>
              <a href={`#sec-${idx}`} style={{ fontWeight: '500', color: 'var(--text-muted)' }}>
                {sec.title}
              </a>
            </li>
          ))}
        </ul>
      </aside>

      {/* Main Doc Content */}
      <div>
        <div style={{ marginBottom: '3rem' }}>
          <span className="badge badge-info" style={{ marginBottom: '1rem' }}>Help Center</span>
          <h1 style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>Technical Documentation</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>
            Learn how the crawler traverses websites, parses links, and prevents security risks.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
          {sections.map((sec, idx) => (
            <section key={idx} id={`sec-${idx}`} style={{ borderBottom: '1px solid var(--border-light)', paddingBottom: '2.5rem' }}>
              <h2 style={{ fontSize: '1.75rem', marginBottom: '1rem' }}>{sec.title}</h2>
              <div style={{ color: 'var(--text-muted)', fontSize: '1rem', whiteSpace: 'pre-wrap', lineHeight: '1.7' }}>
                {sec.content}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
