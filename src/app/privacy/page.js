'use client';

export default function Privacy() {
  return (
    <div className="container" style={{ padding: '6rem 1.5rem', maxWidth: '800px' }}>
      <h1 style={{ fontSize: '2.5rem', marginBottom: '1.5rem' }}>Privacy Policy</h1>
      <div className="card" style={{ padding: '2.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', color: 'var(--text-muted)' }}>
        <p style={{ color: 'var(--text-main)', fontWeight: '500' }}>Last Updated: July 9, 2026</p>
        
        <h2>1. Information We Collect</h2>
        <p>
          We do not require account signups for basic scans. When you run a crawl audit, our servers temporarily track the input URL, parsed sub-links, status codes, and scan logs. This data is stored strictly in volatile server memory (RAM) and is purged regularly.
        </p>

        <h2>2. How We Interact with Target Domains</h2>
        <p>
          Our crawler works as a client fetching public HTML files. It runs security checks to prevent SSRF and parses robots.txt configuration paths. We limit crawler concurrency rates to prevent site strain or resource exhaustion.
        </p>

        <h2>3. Data Deletion & History</h2>
        <p>
          Scan histories are stored locally on your device using browser <code>localStorage</code>. Clearing your browser caches will delete your stored scan audit lists permanently.
        </p>

        <h2>4. Contact Info</h2>
        <p>
          For privacy queries or compliance concerns regarding our user-agent string, please contact support.
        </p>
      </div>
    </div>
  );
}
