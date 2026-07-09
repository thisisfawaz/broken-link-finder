'use client';

import { useState, useEffect, useMemo, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';

function ResultsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const scanId = searchParams.get('scanId');

  const [scanData, setScanData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Table status states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all', '404', '410', '500', 'redirect', 'other'
  const [linkTypeFilter, setLinkTypeFilter] = useState('all'); // 'all', 'internal', 'external'
  const [classificationFilter, setClassificationFilter] = useState('all'); // 'all', 'image', 'pdf', 'word', 'excel', 'video', 'page'
  
  // Sort states
  const [sortField, setSortField] = useState('url'); // 'url', 'statusCode', 'count'
  const [sortDirection, setSortDirection] = useState('asc'); // 'asc', 'desc'

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Selected link for details modal
  const [selectedLink, setSelectedLink] = useState(null);

  // Fetch scan results
  useEffect(() => {
    if (!scanId) {
      setError('No scan ID provided. Launch a scan from the dashboard.');
      setLoading(false);
      return;
    }

    const fetchResults = async () => {
      try {
        const res = await fetch(`/api/scan/status?scanId=${scanId}`);
        if (!res.ok) {
          throw new Error('Scan report not found or has expired.');
        }
        const data = await res.json();
        setScanData(data);
      } catch (err) {
        setError(err.message || 'Error fetching scan results');
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [scanId]);

  // Compute stats and charts dynamically
  const chartsData = useMemo(() => {
    if (!scanData) return null;

    // 1. Broken links by status
    const statusCounts = {};
    // 2. Most problematic pages (pages with most broken links)
    const problematicPages = {};
    // 3. Most linked broken URLs
    const topBrokenUrls = {};

    let internalCount = 0;
    let externalCount = 0;

    scanData.brokenLinks.forEach(link => {
      const status = String(link.statusCode || 'Error');
      statusCounts[status] = (statusCounts[status] || 0) + 1;
      
      const page = link.foundOn;
      problematicPages[page] = (problematicPages[page] || 0) + 1;

      const url = link.url;
      topBrokenUrls[url] = (topBrokenUrls[url] || 0) + 1;

      if (link.type === 'internal') {
        internalCount++;
      } else {
        externalCount++;
      }
    });

    return {
      statusCounts: Object.entries(statusCounts).map(([key, val]) => ({ name: key, value: val })),
      problematicPages: Object.entries(problematicPages)
        .map(([key, val]) => ({ name: key, value: val }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 5),
      topBrokenUrls: Object.entries(topBrokenUrls)
        .map(([key, val]) => ({ name: key, value: val }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 5),
      internalCount,
      externalCount
    };
  }, [scanData]);

  // Handle filtering
  const filteredLinks = useMemo(() => {
    if (!scanData) return [];

    return scanData.brokenLinks.filter((link) => {
      // 1. Search Query
      const q = searchQuery.toLowerCase();
      const matchSearch =
        link.url.toLowerCase().includes(q) ||
        (link.anchorText && link.anchorText.toLowerCase().includes(q)) ||
        link.foundOn.toLowerCase().includes(q) ||
        String(link.statusCode).toLowerCase().includes(q);

      if (!matchSearch) return false;

      // 2. Status code filter
      const statusStr = String(link.statusCode);
      if (statusFilter !== 'all') {
        if (statusFilter === '404' && statusStr !== '404') return false;
        if (statusFilter === '410' && statusStr !== '410') return false;
        if (statusFilter === '500' && !statusStr.startsWith('5')) return false;
        if (statusFilter === 'redirect' && !['301', '302'].includes(statusStr)) return false;
        if (statusFilter === 'other' && ['404', '410', '301', '302'].includes(statusStr) && !statusStr.startsWith('5')) return false;
      }

      // 3. Link type (internal vs external)
      if (linkTypeFilter !== 'all' && link.type !== linkTypeFilter) return false;

      // 4. Classification (image, pdf, page etc.)
      if (classificationFilter !== 'all' && link.classification !== classificationFilter) return false;

      return true;
    });
  }, [scanData, searchQuery, statusFilter, linkTypeFilter, classificationFilter]);

  // Handle sorting
  const sortedLinks = useMemo(() => {
    const list = [...filteredLinks];
    list.sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];

      // Convert to strings for consistent text sorting
      if (typeof valA === 'string') valA = valA.toLowerCase();
      if (typeof valB === 'string') valB = valB.toLowerCase();

      if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
    return list;
  }, [filteredLinks, sortField, sortDirection]);

  // Handle pagination
  const paginatedLinks = useMemo(() => {
    const startIdx = (currentPage - 1) * itemsPerPage;
    return sortedLinks.slice(startIdx, startIdx + itemsPerPage);
  }, [sortedLinks, currentPage]);

  const totalPages = Math.ceil(sortedLinks.length / itemsPerPage) || 1;

  // Toggle sort order
  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
    setCurrentPage(1);
  };

  // Export functions
  const downloadJSON = () => {
    const jsonStr = JSON.stringify(sortedLinks, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `antilink-report-${scanId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadCSV = () => {
    const headers = ['Broken URL', 'Status Code', 'Type', 'Found On Page', 'Anchor Text', 'Occurrences'];
    const rows = sortedLinks.map((l) => [
      l.url,
      l.statusCode,
      l.type,
      l.foundOn,
      l.anchorText || '',
      l.count || 1
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.map((val) => `"${String(val).replace(/"/g, '""')}"`).join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const a = document.createElement('a');
    a.href = encodedUri;
    a.download = `antilink-report-${scanId}.csv`;
    a.click();
  };

  const printReport = () => {
    const printWindow = window.open('', '_blank');
    const content = `
      <html>
        <head>
          <title>Antilink Broken Link Audit Report</title>
          <style>
            body { font-family: sans-serif; color: #0f172a; padding: 2rem; }
            h1 { font-size: 2rem; margin-bottom: 0.5rem; }
            .url { color: #4f46e5; word-break: break-all; margin-bottom: 1.5rem; }
            table { width: 100%; border-collapse: collapse; margin-top: 1.5rem; }
            th, td { border: 1px solid #cbd5e1; padding: 0.75rem; text-align: left; font-size: 0.85rem; }
            th { background-color: #f1f5f9; }
            .badge { display: inline-block; padding: 0.2rem 0.5rem; border-radius: 4px; font-size: 0.7rem; font-weight: bold; text-transform: uppercase; }
            .badge-danger { background-color: #fee2e2; color: #ef4444; }
            .badge-warn { background-color: #fef3c7; color: #d97706; }
          </style>
        </head>
        <body>
          <h1>Broken Link Audit Report</h1>
          <div class="url">Target URL: ${scanData.startUrl}</div>
          <div>Scanned Pages: ${scanData.pagesCrawledCount} | Checked Links: ${scanData.linksCheckedCount} | Broken Links: ${scanData.brokenLinksCount}</div>
          <table>
            <thead>
              <tr>
                <th>Broken URL</th>
                <th>Status</th>
                <th>Type</th>
                <th>Anchor Text</th>
                <th>Found On Page</th>
              </tr>
            </thead>
            <tbody>
              ${sortedLinks.map((l) => `
                <tr>
                  <td style="word-break:break-all;">${l.url}</td>
                  <td><span class="badge ${l.statusCode >= 400 ? 'badge-danger' : 'badge-warn'}">${l.statusCode}</span></td>
                  <td>${l.type}</td>
                  <td>${l.anchorText || '(None)'}</td>
                  <td style="word-break:break-all;">${l.foundOn}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <script>window.print();</script>
        </body>
      </html>
    `;
    printWindow.document.write(content);
    printWindow.document.close();
  };

  const handleCopyLink = (urlToCopy) => {
    navigator.clipboard.writeText(urlToCopy);
    alert('Copied link URL to clipboard!');
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '6rem 1.5rem', textAlign: 'center' }}>
        <div className="spinner" style={{ margin: '0 auto 1.5rem', width: '2.5rem', height: '2.5rem', border: '4px solid var(--border-light)', borderTopColor: 'var(--primary)' }}></div>
        <h3>Loading Audit Metrics...</h3>
        <p style={{ color: 'var(--text-muted)' }}>Retrieving scan results and preparing dashboards.</p>
      </div>
    );
  }

  if (error || !scanData) {
    return (
      <div className="container" style={{ padding: '6rem 1.5rem', textAlign: 'center' }}>
        <div className="badge badge-danger" style={{ marginBottom: '1rem', fontSize: '1rem' }}>⚠️ Error</div>
        <h2>Could Not Display Results</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', maxWidth: '500px', margin: '1rem auto' }}>
          {error || 'The requested scan report could not be found or has expired.'}
        </p>
        <Link href="/dashboard" className="btn btn-primary">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  // Calculate scan time
  const formatTime = (ms) => {
    if (!ms) return '0s';
    const totalSecs = Math.floor(ms / 1000);
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
  };

  return (
    <div className="container results-container" style={{ padding: '4rem 1.5rem' }}>
      {/* Page Header */}
      <div className="results-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.5rem', marginBottom: '2.5rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
            <span className={`badge badge-${scanData.status === 'completed' ? 'success' : 'warning'}`}>
              Scan {scanData.status}
            </span>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Completed in {formatTime(scanData.elapsedTimeMs)}
            </span>
          </div>
          <h1 style={{ fontSize: '2.25rem', wordBreak: 'break-all' }}>{scanData.startUrl}</h1>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button onClick={printReport} className="btn btn-secondary">🖨️ PDF Report</button>
          <button onClick={downloadCSV} className="btn btn-secondary">📄 CSV Export</button>
          <button onClick={downloadJSON} className="btn btn-secondary">💾 JSON Export</button>
          <Link href="/dashboard" className="btn btn-primary">Scan New Site</Link>
        </div>
      </div>

      {/* Summary Cards Row */}
      <div className="summary-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
        <div className="card summary-card">
          <span className="summary-lbl">Pages Crawled</span>
          <span className="summary-val">{scanData.pagesCrawledCount}</span>
        </div>
        <div className="card summary-card">
          <span className="summary-lbl">Links Checked</span>
          <span className="summary-val">{scanData.linksCheckedCount}</span>
        </div>
        <div className="card summary-card" style={{ borderColor: scanData.brokenLinksCount > 0 ? 'var(--danger)' : 'var(--border-light)' }}>
          <span className="summary-lbl">Broken Links</span>
          <span className="summary-val" style={{ color: scanData.brokenLinksCount > 0 ? 'var(--danger)' : 'inherit' }}>
            {scanData.brokenLinksCount}
          </span>
        </div>
        <div className="card summary-card">
          <span className="summary-lbl">Redirects Found</span>
          <span className="summary-val">{scanData.redirectsCount}</span>
        </div>
        <div className="card summary-card">
          <span className="summary-lbl">Images Checked</span>
          <span className="summary-val">{scanData.imagesCheckedCount}</span>
        </div>
        <div className="card summary-card">
          <span className="summary-lbl">Files Checked</span>
          <span className="summary-val">{scanData.filesCheckedCount}</span>
        </div>
      </div>

      {/* Visual Charts Section (SVG Based) */}
      <div className="charts-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '3rem' }}>
        {/* Broken links by status */}
        <div className="card">
          <h3>Broken Links by Status</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>Distribution of HTTP errors found.</p>
          {chartsData.statusCounts.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>No broken links to chart.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {chartsData.statusCounts.map((item) => {
                const max = Math.max(...chartsData.statusCounts.map(c => c.value));
                const percent = (item.value / max) * 100;
                return (
                  <div key={item.name} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <span style={{ width: '80px', fontWeight: '600', fontSize: '0.9rem' }}>{item.name}</span>
                    <div style={{ flex: 1, backgroundColor: 'var(--bg-main)', height: '1.25rem', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{ backgroundColor: 'var(--danger)', width: `${percent}%`, height: '100%', borderRadius: '4px' }}></div>
                    </div>
                    <span style={{ width: '40px', textAlign: 'right', fontWeight: '500' }}>{item.value}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Link distribution: Internal vs External */}
        <div className="card">
          <h3>Link Composition</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>Comparison of internal vs external links checked.</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', padding: '1rem 0' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '500' }}>
                <span>Internal Links ({chartsData.internalCount})</span>
                <span>{scanData.linksCheckedCount ? Math.round((chartsData.internalCount / scanData.linksCheckedCount) * 100) : 0}%</span>
              </div>
              <div style={{ backgroundColor: 'var(--bg-main)', height: '1.25rem', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ backgroundColor: 'var(--primary)', width: `${scanData.linksCheckedCount ? (chartsData.internalCount / scanData.linksCheckedCount) * 100 : 0}%`, height: '100%' }}></div>
              </div>
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '500' }}>
                <span>External Links ({chartsData.externalCount})</span>
                <span>{scanData.linksCheckedCount ? Math.round((chartsData.externalCount / scanData.linksCheckedCount) * 100) : 0}%</span>
              </div>
              <div style={{ backgroundColor: 'var(--bg-main)', height: '1.25rem', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ backgroundColor: 'var(--secondary)', width: `${scanData.linksCheckedCount ? (chartsData.externalCount / scanData.linksCheckedCount) * 100 : 0}%`, height: '100%' }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Most problematic pages */}
        <div className="card" style={{ gridColumn: 'span 2' }}>
          <h3>Most Problematic Pages</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>Pages hosting the highest number of dead links.</p>
          {chartsData.problematicPages.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>No broken links found.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {chartsData.problematicPages.map((item) => {
                const max = chartsData.problematicPages[0].value;
                const percent = (item.value / max) * 100;
                return (
                  <div key={item.name} style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                      <span style={{ fontWeight: '500', wordBreak: 'break-all', color: 'var(--primary)' }}>{item.name}</span>
                      <span style={{ fontWeight: '600' }}>{item.value} dead links</span>
                    </div>
                    <div style={{ backgroundColor: 'var(--bg-main)', height: '0.75rem', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{ backgroundColor: 'var(--warning)', width: `${percent}%`, height: '100%', borderRadius: '4px' }}></div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Main Broken Links Table Section */}
      <div className="card table-card" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
          <h3>Discovered Broken Links ({sortedLinks.length})</h3>
          
          {/* Filters controls */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
            <input
              type="text"
              placeholder="Search URL, Anchor..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              className="form-input"
              style={{ width: '200px', padding: '0.45rem 0.75rem', fontSize: '0.85rem' }}
            />
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
              className="form-input"
              style={{ width: '130px', padding: '0.45rem', fontSize: '0.85rem' }}
            >
              <option value="all">All Errors</option>
              <option value="404">404 Not Found</option>
              <option value="410">410 Gone</option>
              <option value="500">5xx Server Err</option>
              <option value="redirect">Redirects</option>
              <option value="other">Other Errors</option>
            </select>
            <select
              value={linkTypeFilter}
              onChange={(e) => { setLinkTypeFilter(e.target.value); setCurrentPage(1); }}
              className="form-input"
              style={{ width: '130px', padding: '0.45rem', fontSize: '0.85rem' }}
            >
              <option value="all">All Locations</option>
              <option value="internal">Internal Links</option>
              <option value="external">External Links</option>
            </select>
            <select
              value={classificationFilter}
              onChange={(e) => { setClassificationFilter(e.target.value); setCurrentPage(1); }}
              className="form-input"
              style={{ width: '120px', padding: '0.45rem', fontSize: '0.85rem' }}
            >
              <option value="all">All Formats</option>
              <option value="page">Pages</option>
              <option value="image">Images</option>
              <option value="pdf">PDFs</option>
              <option value="word">Word Docs</option>
              <option value="excel">Excel Files</option>
              <option value="video">Videos</option>
            </select>
          </div>
        </div>

        {/* Broken links table */}
        <div className="table-responsive">
          <table className="results-table">
            <thead>
              <tr>
                <th onClick={() => handleSort('url')} style={{ cursor: 'pointer' }}>
                  Broken URL {sortField === 'url' ? (sortDirection === 'asc' ? '▲' : '▼') : ''}
                </th>
                <th onClick={() => handleSort('statusCode')} style={{ cursor: 'pointer', width: '100px' }}>
                  Status {sortField === 'statusCode' ? (sortDirection === 'asc' ? '▲' : '▼') : ''}
                </th>
                <th style={{ width: '100px' }}>Scope</th>
                <th>Anchor Text</th>
                <th>Found On Page</th>
                <th onClick={() => handleSort('count')} style={{ cursor: 'pointer', width: '100px', textAlign: 'center' }}>
                  Occur {sortField === 'count' ? (sortDirection === 'asc' ? '▲' : '▼') : ''}
                </th>
              </tr>
            </thead>
            <tbody>
              {paginatedLinks.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                    No broken links match the current filter selection.
                  </td>
                </tr>
              ) : (
                paginatedLinks.map((link, idx) => (
                  <tr key={idx} onClick={() => setSelectedLink(link)} style={{ cursor: 'pointer' }} className="table-row-hover">
                    <td style={{ fontWeight: '500', wordBreak: 'break-all' }}>{link.url}</td>
                    <td>
                      <span className={`badge badge-${String(link.statusCode).startsWith('5') || link.statusCode === 'Blocked' || link.statusCode === 'DNS_Err' ? 'danger' : 'warning'}`}>
                        {link.statusCode}
                      </span>
                    </td>
                    <td>
                      <span className="badge badge-info" style={{ backgroundColor: link.type === 'internal' ? 'var(--primary-light)' : 'var(--bg-main)' }}>
                        {link.type}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-muted)' }}>{link.anchorText || '(No Text)'}</td>
                    <td style={{ fontSize: '0.85rem', color: 'var(--text-muted)', wordBreak: 'break-all' }}>{link.foundOn}</td>
                    <td style={{ textAlign: 'center', fontWeight: '600' }}>{link.count || 1}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination controls */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, sortedLinks.length)} of {sortedLinks.length} entries
          </span>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
              className="btn btn-secondary"
              style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
            >
              Previous
            </button>
            <button
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="btn btn-secondary"
              style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Detail Modal Dialog */}
      {selectedLink && (
        <div className="modal-backdrop" onClick={() => setSelectedLink(null)}>
          <div className="modal-content card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
              <h3>Broken Link Details</h3>
              <button className="close-modal-btn" onClick={() => setSelectedLink(null)}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>

            <div className="modal-details" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="detail-item">
                <span className="detail-lbl">Broken Link URL</span>
                <span className="detail-val" style={{ color: 'var(--danger)', fontWeight: '500', wordBreak: 'break-all' }}>{selectedLink.url}</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="detail-item">
                  <span className="detail-lbl">Status Code</span>
                  <span className="detail-val">{selectedLink.statusCode}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-lbl">Link Scope</span>
                  <span className="detail-val" style={{ textTransform: 'capitalize' }}>{selectedLink.type} Link</span>
                </div>
              </div>
              <div className="detail-item">
                <span className="detail-lbl">Anchor Text</span>
                <span className="detail-val">{selectedLink.anchorText || '(Empty)'}</span>
              </div>
              <div className="detail-item">
                <span className="detail-lbl">Resource Classification</span>
                <span className="detail-val" style={{ textTransform: 'capitalize' }}>{selectedLink.classification || 'page'}</span>
              </div>
              <div className="detail-item">
                <span className="detail-lbl">First Discovered On</span>
                <span className="detail-val" style={{ wordBreak: 'break-all' }}>{selectedLink.foundOn}</span>
              </div>
              <div className="detail-item">
                <span className="detail-lbl">Total Occurrences Found</span>
                <span className="detail-val">{selectedLink.count || 1} times</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem', borderTop: '1px solid var(--border-light)', paddingTop: '1.5rem' }}>
              <button onClick={() => handleCopyLink(selectedLink.url)} className="btn btn-primary" style={{ flex: 1 }}>
                Copy URL
              </button>
              <button onClick={() => { handleCopyLink(selectedLink.url); setSelectedLink(null); }} className="btn btn-secondary" style={{ flex: 1 }}>
                Export Item Detail
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .results-container {
          display: flex;
          flex-direction: column;
        }

        .summary-card {
          padding: 1.5rem;
          text-align: left;
        }

        .summary-lbl {
          font-size: 0.85rem;
          color: var(--text-muted);
          font-weight: 500;
          display: block;
          margin-bottom: 0.25rem;
        }

        .summary-val {
          font-family: var(--font-display);
          font-size: 1.75rem;
          font-weight: 800;
        }

        @media (max-width: 768px) {
          .charts-grid {
            grid-template-columns: 1fr !important;
          }
          .results-header {
            flex-direction: column;
            align-items: stretch;
          }
        }

        /* Results table hover styles */
        .results-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }

        .results-table th, .results-table td {
          padding: 1rem 1.25rem;
          border-bottom: 1px solid var(--border-light);
          font-size: 0.9rem;
        }

        .results-table th {
          background-color: var(--bg-main);
          font-weight: 600;
          color: var(--text-muted);
        }

        .table-row-hover:hover {
          background-color: var(--bg-main);
        }

        /* Modal Dialog styling */
        .modal-backdrop {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: rgba(15, 23, 42, 0.6);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          backdrop-filter: blur(4px);
        }

        .modal-content {
          width: 100%;
          max-width: 500px;
          animation: scaleUp 0.15s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .close-modal-btn {
          cursor: pointer;
          color: var(--text-muted);
        }

        .detail-item {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .detail-lbl {
          font-size: 0.8rem;
          color: var(--text-muted);
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .detail-val {
          font-size: 0.95rem;
          font-weight: 500;
        }

        @keyframes scaleUp {
          from { transform: scale(0.95); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
}

export default function Results() {
  return (
    <Suspense fallback={
      <div className="container" style={{ padding: '6rem 1.5rem', textAlign: 'center' }}>
        <h3>Loading Audit Metrics...</h3>
      </div>
    }>
      <ResultsContent />
    </Suspense>
  );
}
