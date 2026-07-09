'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

function DashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // URL Input states
  const [url, setUrl] = useState('');
  const [limit, setLimit] = useState(100);
  const [error, setError] = useState('');
  
  // Scanning state
  const [activeScanId, setActiveScanId] = useState(null);
  const [scanStatus, setScanStatus] = useState(null); // 'crawling', 'completed', 'cancelled', 'failed'
  const [progress, setProgress] = useState(null);
  const [recentScans, setRecentScans] = useState([]);

  const pollInterval = useRef(null);

  // Load recent scans from localStorage
  useEffect(() => {
    const history = localStorage.getItem('antilink_scan_history');
    if (history) {
      try {
        setRecentScans(JSON.parse(history));
      } catch {
        // Clear corrupt history
        localStorage.removeItem('antilink_scan_history');
      }
    }
  }, []);

  // Detect auto-trigger URL parameter
  useEffect(() => {
    const urlParam = searchParams.get('url');
    if (urlParam) {
      setUrl(urlParam);
      triggerScan(urlParam, 100);
    }
  }, [searchParams]);

  // Poll active scan status
  useEffect(() => {
    if (activeScanId) {
      pollInterval.current = setInterval(checkScanStatus, 1000);
    }
    return () => {
      if (pollInterval.current) clearInterval(pollInterval.current);
    };
  }, [activeScanId]);

  const checkScanStatus = async () => {
    if (!activeScanId) return;
    try {
      const res = await fetch(`/api/scan/status?scanId=${activeScanId}`);
      if (!res.ok) {
        throw new Error('Failed to retrieve scan status');
      }
      const data = await res.json();
      setProgress(data);
      setScanStatus(data.status);

      if (data.status === 'completed' || data.status === 'cancelled' || data.status === 'failed') {
        if (pollInterval.current) clearInterval(pollInterval.current);
        
        // Save scan details to recent scans list
        updateScanHistory({
          scanId: data.scanId,
          url: data.startUrl,
          pagesCrawledCount: data.pagesCrawledCount,
          brokenLinksCount: data.brokenLinksCount,
          status: data.status,
          date: new Date().toLocaleDateString()
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const updateScanHistory = (completedScan) => {
    setRecentScans((prev) => {
      // Remove duplicate ID if exists, prepend new item, keep last 10
      const filtered = prev.filter((item) => item.scanId !== completedScan.scanId);
      const updated = [completedScan, ...filtered].slice(0, 10);
      localStorage.setItem('antilink_scan_history', JSON.stringify(updated));
      return updated;
    });
  };

  const triggerScan = async (targetUrl, pageLimit) => {
    setError('');
    setProgress(null);
    setScanStatus(null);
    
    let normalized = targetUrl.trim();
    if (!/^https?:\/\//i.test(normalized)) {
      normalized = 'https://' + normalized;
    }

    try {
      new URL(normalized);
    } catch {
      setError('Please enter a valid website URL (e.g. https://example.com)');
      return;
    }

    try {
      setScanStatus('starting');
      const res = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: normalized, limit: pageLimit })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to start scan');
      }

      setActiveScanId(data.scanId);
      setScanStatus('crawling');
      setProgress({
        startUrl: normalized,
        pagesCrawledCount: 0,
        linksCheckedCount: 0,
        brokenLinksCount: 0,
        elapsedTimeMs: 0,
        currentPage: 'Initializing crawler...'
      });
    } catch (err) {
      setError(err.message || 'Error occurred starting scan');
      setScanStatus(null);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!url) {
      setError('Please provide a URL to crawl');
      return;
    }
    triggerScan(url, limit);
  };

  const cancelScan = async () => {
    if (!activeScanId) return;
    try {
      const res = await fetch('/api/scan/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scanId: activeScanId })
      });
      if (res.ok) {
        setScanStatus('cancelled');
        if (pollInterval.current) clearInterval(pollInterval.current);
      }
    } catch (err) {
      console.error('Cancellation failed', err);
    }
  };

  const handleReset = () => {
    setActiveScanId(null);
    setScanStatus(null);
    setProgress(null);
    setUrl('');
  };

  // Helper formatting milliseconds
  const formatTime = (ms) => {
    if (!ms) return '0s';
    const totalSecs = Math.floor(ms / 1000);
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
  };

  // Calculate percentage of scan completeness for progress bar (estimate based on crawling limit)
  const getProgressPercentage = () => {
    if (!progress) return 0;
    const count = progress.pagesCrawledCount || 0;
    const pct = Math.min((count / limit) * 100, 100);
    return Math.max(pct, 5); // start with a small indicator
  };

  return (
    <div className="container dashboard-container" style={{ padding: '4rem 1.5rem' }}>
      <div className="dashboard-header" style={{ marginBottom: '2.5rem' }}>
        <h1>Console Dashboard</h1>
        <p style={{ color: 'var(--text-muted)' }}>Crawl target domain resources and gather broken backlink assets.</p>
      </div>

      {!activeScanId ? (
        <div className="dashboard-grid">
          {/* Scan Config Panel */}
          <div className="card scan-config-card" style={{ gridColumn: 'span 2' }}>
            <h3>Create New Crawl</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
              We will recursively scan the website starting at the designated URL. SSRF protection is enabled automatically.
            </p>

            <form onSubmit={handleFormSubmit}>
              <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                  Target Website URL
                </label>
                <input
                  type="text"
                  placeholder="https://example.com"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="form-input"
                />
              </div>

              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                  Crawl Limit (Max Pages Crawled)
                </label>
                <select
                  value={limit}
                  onChange={(e) => setLimit(Number(e.target.value))}
                  className="form-input"
                  style={{ cursor: 'pointer' }}
                >
                  <option value={20}>20 Pages (Fast audit)</option>
                  <option value={50}>50 Pages (Medium audit)</option>
                  <option value={100}>100 Pages (Comprehensive audit)</option>
                </select>
              </div>

              {error && <p className="error-text" style={{ marginBottom: '1.25rem' }}>{error}</p>}

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                Launch Crawler Scanner
              </button>
            </form>

            <div className="examples-box" style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-light)' }}>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: '500' }}>Examples to try:</span>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                <button className="example-btn" onClick={() => setUrl('https://example.com')}>
                  example.com
                </button>
                <button className="example-btn" onClick={() => setUrl('https://httpstat.us')}>
                  httpstat.us
                </button>
              </div>
            </div>
          </div>

          {/* Quick Statistics Summary Panel */}
          <div className="card quick-actions-card">
            <h3>Diagnostic Tools</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
              Perform SEO diagnostics and discover backlink opportunities.
            </p>
            <div className="quick-action-links" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div className="action-row">
                <span>SSRF Shield Status</span>
                <span className="badge badge-success">Active</span>
              </div>
              <div className="action-row">
                <span>Concurrency Slots</span>
                <span>5 requests/sec</span>
              </div>
              <div className="action-row">
                <span>robots.txt Compliance</span>
                <span className="badge badge-info">Strict</span>
              </div>
              <div className="action-row">
                <span>User Agent ID</span>
                <span>BrokenLinkOpportunityFinder/1.0</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Progress Crawler Display Panel */
        <div className="card scanning-panel-card" style={{ padding: '2.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <div>
              <span className="badge badge-info" style={{ marginBottom: '0.5rem' }}>
                {scanStatus === 'crawling' ? 'Scanning Website...' : scanStatus?.toUpperCase()}
              </span>
              <h3 style={{ wordBreak: 'break-all' }}>{progress?.startUrl}</h3>
            </div>
            
            {scanStatus === 'crawling' && (
              <button onClick={cancelScan} className="btn btn-danger" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>
                Cancel Scan
              </button>
            )}

            {(scanStatus === 'completed' || scanStatus === 'cancelled' || scanStatus === 'failed') && (
              <div style={{ display: 'flex', gap: '1rem' }}>
                <Link href={`/results?scanId=${activeScanId}`} className="btn btn-primary">
                  View Full Report
                </Link>
                <button onClick={handleReset} className="btn btn-secondary">
                  Scan New URL
                </button>
              </div>
            )}
          </div>

          {/* Progress bar container */}
          <div style={{ marginBottom: '2rem' }}>
            <div className="progress-container">
              <div className="progress-bar" style={{ width: `${getProgressPercentage()}%` }}></div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              <span>Scanned {progress?.pagesCrawledCount || 0} / {limit} target pages</span>
              <span>Duration: {formatTime(progress?.elapsedTimeMs)}</span>
            </div>
          </div>

          {/* Crawler Realtime Dashboard Metrics */}
          <div className="stats-row" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
            <div className="stat-box">
              <span className="stat-label">Pages Visited</span>
              <span className="stat-val">{progress?.pagesCrawledCount || 0}</span>
            </div>
            <div className="stat-box">
              <span className="stat-label">Links Checked</span>
              <span className="stat-val">{progress?.linksCheckedCount || 0}</span>
            </div>
            <div className="stat-box" style={{ borderColor: (progress?.brokenLinksCount > 0) ? 'var(--danger)' : 'var(--border-light)' }}>
              <span className="stat-label">Broken Links</span>
              <span className="stat-val" style={{ color: (progress?.brokenLinksCount > 0) ? 'var(--danger)' : 'inherit' }}>
                {progress?.brokenLinksCount || 0}
              </span>
            </div>
            <div className="stat-box">
              <span className="stat-label">Redirects Found</span>
              <span className="stat-val">{progress?.redirectsCount || 0}</span>
            </div>
          </div>

          {/* Crawler Console Output */}
          <div className="crawler-console">
            <div className="console-header">
              <span>Crawl log output</span>
              {scanStatus === 'crawling' && <div className="spinner"></div>}
            </div>
            <div className="console-body">
              <div className="console-line">
                <span className="timestamp">[{new Date().toLocaleTimeString()}]</span> Initializing DNS resolve & SSRF security checking...
              </div>
              {progress?.pagesCrawled?.map((pUrl, idx) => (
                <div key={idx} className="console-line">
                  <span className="timestamp">[{new Date().toLocaleTimeString()}]</span> Crawled page: <span className="console-url">{pUrl}</span>
                </div>
              ))}
              {progress?.currentPage && (
                <div className="console-line current">
                  <span className="timestamp">[{new Date().toLocaleTimeString()}]</span> Current: <span className="console-url">{progress.currentPage}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* History table */}
      <div className="history-section" style={{ marginTop: '4rem' }}>
        <h3>Recent Audit Reports</h3>
        {recentScans.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)', marginTop: '1rem' }}>
            <p>No recent website scans. Enter a URL above to perform your first audit report.</p>
          </div>
        ) : (
          <div className="table-responsive" style={{ marginTop: '1rem' }}>
            <table className="history-table">
              <thead>
                <tr>
                  <th>Target URL</th>
                  <th>Status</th>
                  <th>Pages Scanned</th>
                  <th>Broken Links</th>
                  <th>Scan Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentScans.map((scan) => (
                  <tr key={scan.scanId}>
                    <td style={{ fontWeight: '500', wordBreak: 'break-all' }}>{scan.url}</td>
                    <td>
                      <span className={`badge badge-${scan.status === 'completed' ? 'success' : scan.status === 'cancelled' ? 'warning' : 'danger'}`}>
                        {scan.status}
                      </span>
                    </td>
                    <td>{scan.pagesCrawledCount}</td>
                    <td>
                      <span style={{ color: scan.brokenLinksCount > 0 ? 'var(--danger)' : 'inherit', fontWeight: scan.brokenLinksCount > 0 ? 'bold' : 'normal' }}>
                        {scan.brokenLinksCount}
                      </span>
                    </td>
                    <td>{scan.date}</td>
                    <td>
                      <Link href={`/results?scanId=${scan.scanId}`} className="btn btn-secondary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>
                        View Report
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <style jsx>{`
        .dashboard-grid {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 2rem;
        }

        @media (max-width: 768px) {
          .dashboard-grid {
            grid-template-columns: 1fr;
          }
          .stats-row {
            grid-template-columns: 1fr 1fr !important;
          }
        }

        .example-btn {
          background-color: var(--bg-main);
          border: 1px solid var(--border-light);
          padding: 0.35rem 0.75rem;
          border-radius: var(--radius-sm);
          font-size: 0.85rem;
          cursor: pointer;
          font-weight: 500;
          color: var(--text-muted);
          transition: var(--transition-smooth);
        }

        .example-btn:hover {
          background-color: var(--primary-light);
          border-color: var(--primary);
          color: var(--primary);
        }

        .action-row {
          display: flex;
          justify-content: space-between;
          padding: 0.65rem 0;
          border-bottom: 1px solid var(--border-light);
          font-size: 0.9rem;
          font-weight: 500;
        }

        .action-row:last-child {
          border-bottom: none;
        }

        .stat-box {
          border: 1px solid var(--border-light);
          padding: 1.25rem;
          border-radius: var(--radius-md);
          background-color: var(--bg-card);
          text-align: center;
        }

        .stat-label {
          display: block;
          font-size: 0.85rem;
          color: var(--text-muted);
          margin-bottom: 0.25rem;
          font-weight: 500;
        }

        .stat-val {
          font-family: var(--font-display);
          font-size: 1.75rem;
          font-weight: 800;
        }

        /* Crawler Console terminal style */
        .crawler-console {
          background-color: #0f172a;
          border-radius: var(--radius-md);
          color: #f8fafc;
          font-family: var(--font-mono), monospace;
          font-size: 0.85rem;
          overflow: hidden;
          box-shadow: var(--shadow-lg);
        }

        .console-header {
          background-color: #1e293b;
          padding: 0.75rem 1.25rem;
          font-weight: 600;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid #334155;
          color: #94a3b8;
        }

        .console-body {
          padding: 1.25rem;
          max-height: 250px;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .console-line {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .console-line.current {
          color: #38bdf8;
          font-weight: 600;
        }

        .timestamp {
          color: #64748b;
          margin-right: 0.5rem;
        }

        .console-url {
          color: #10b981;
        }

        .spinner {
          width: 0.85rem;
          height: 0.85rem;
          border: 2px solid #64748b;
          border-top-color: #38bdf8;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        /* Table responsiveness styles */
        .table-responsive {
          width: 100%;
          overflow-x: auto;
          background-color: var(--bg-card);
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-light);
          box-shadow: var(--shadow-sm);
        }

        .history-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }

        .history-table th, .history-table td {
          padding: 1rem 1.5rem;
          border-bottom: 1px solid var(--border-light);
          font-size: 0.95rem;
        }

        .history-table th {
          background-color: var(--bg-main);
          font-weight: 600;
          color: var(--text-muted);
        }

        .history-table tr:last-child td {
          border-bottom: none;
        }
      `}</style>
    </div>
  );
}

export default function Dashboard() {
  return (
    <Suspense fallback={
      <div className="container" style={{ padding: '6rem 1.5rem', textAlign: 'center' }}>
        <h3>Loading Console...</h3>
      </div>
    }>
      <DashboardContent />
    </Suspense>
  );
}
