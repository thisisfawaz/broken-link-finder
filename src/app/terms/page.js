'use client';

export default function Terms() {
  return (
    <div className="container" style={{ padding: '6rem 1.5rem', maxWidth: '800px' }}>
      <h1 style={{ fontSize: '2.5rem', marginBottom: '1.5rem' }}>Terms of Service</h1>
      <div className="card" style={{ padding: '2.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', color: 'var(--text-muted)' }}>
        <p style={{ color: 'var(--text-main)', fontWeight: '500' }}>Last Updated: July 9, 2026</p>
        
        <h2>1. Terms of Use</h2>
        <p>
          By using Antilink, you agree to comply with all applicable local, national, and international laws. You agree not to use the crawler to scan unauthorized, private, or secure assets.
        </p>

        <h2>2. Crawling Guidelines</h2>
        <p>
          You represent that you have the right to analyze target pages or that target pages are publicly accessible. You may not attempt to circumvent authentication headers, brute force endpoints, or run Denial-of-Service actions using our scanning nodes.
        </p>

        <h2>3. Server Safety & SSRF</h2>
        <p>
          Our tools block localhost, local subnets, and database interfaces. Any attempt to modify system request parameters or conduct Server-Side Request Forgery using system endpoints is a violation of these terms and will result in IP bans.
        </p>

        <h2>4. Disclaimers</h2>
        <p>
          Antilink is provided "as is" without warranties of any kind. We are not liable for target server blocks, DNS downtime, or network connection failures.
        </p>
      </div>
    </div>
  );
}
