'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function Home() {
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  const handleStartScan = (e) => {
    e.preventDefault();
    setError('');

    if (!url) {
      setError('Please enter a website URL');
      return;
    }

    let normalizedUrl = url.trim();
    if (!/^https?:\/\//i.test(normalizedUrl)) {
      normalizedUrl = 'https://' + normalizedUrl;
    }

    try {
      new URL(normalizedUrl);
      router.push(`/dashboard?url=${encodeURIComponent(normalizedUrl)}`);
    } catch {
      setError('Please enter a valid website URL (e.g., example.com)');
    }
  };

  const faqs = [
    {
      q: 'What is a broken link building opportunity?',
      a: 'Broken link building involves finding pages on other websites that link to dead resources (404 pages). You can then reach out to the site owner, point out the broken link, and suggest your high-quality content as a replacement.',
    },
    {
      q: 'Does this respect robots.txt?',
      a: 'Yes. Our crawler parses and strictly respects the directives in your target site\'s robots.txt before indexing any paths.',
    },
    {
      q: 'Is my internal network safe?',
      a: 'Absolutely. We enforce SSRF safeguards preventing our crawler engine from reaching localhost, private subnet addresses, or local networks.',
    },
    {
      q: 'Can I export the scan results?',
      a: 'Yes, you can export reports in CSV, JSON, and standard clean PDF formats directly from the scan results dashboard.',
    },
  ];

  return (
    <div className="home-container">
      {/* Hero Section */}
      <section className="hero">
        <div className="container hero-content">
          <div className="badge badge-info" style={{ marginBottom: '1rem' }}>
            ⚡ Instant Link Crawler
          </div>
          <h1>Find Broken Links & SEO Opportunities in Seconds</h1>
          <p className="hero-subtext">
            Crawl any website, extract internal & external links, discover 404 errors, and uncover valuable broken link building opportunities to boost your search rankings.
          </p>

          <form onSubmit={handleStartScan} className="scan-form">
            <div className="input-group">
              <input
                type="text"
                placeholder="Enter website URL (e.g., example.com)"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="form-input scan-input"
              />
              <button type="submit" className="btn btn-primary scan-btn">
                Scan Website
              </button>
            </div>
            {error && <p className="error-text">{error}</p>}
          </form>

          <p className="example-text">
            Try scanning: <span className="example-link" onClick={() => setUrl('https://example.com')}>https://example.com</span>
          </p>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-grid-section">
        <div className="container">
          <div className="section-header">
            <h2>Everything you need for link audits</h2>
            <p>Designed for writers, marketers, SEO specialists, agencies, and builders.</p>
          </div>
          <div className="grid">
            <div className="card feature-card">
              <div className="feature-icon">🔍</div>
              <h3>Deep Crawling</h3>
              <p>Crawls public internal pages, gathering all embedded links, assets, and images recursively.</p>
            </div>
            <div className="card feature-card">
              <div className="feature-icon">🛡️</div>
              <h3>SSRF Protected</h3>
              <p>Built-in security resolves DNS hostnames to verify and reject internal network targets.</p>
            </div>
            <div className="card feature-card">
              <div className="feature-icon">📊</div>
              <h3>Rich Visualizations</h3>
              <p>Understand link health instantly using custom SVG status maps and problematic page tallies.</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="how-it-works">
        <div className="container">
          <div className="section-header">
            <h2>How It Works</h2>
            <p>Simple 3-step workflow to unlock new backlink opportunities.</p>
          </div>
          <div className="steps-container">
            <div className="step-card">
              <div className="step-num">1</div>
              <h3>Enter URL</h3>
              <p>Input the target domain you want to audit. We normalize it and scan its robots.txt file.</p>
            </div>
            <div className="step-arrow">→</div>
            <div className="step-card">
              <div className="step-num">2</div>
              <h3>Wait for Crawl</h3>
              <p>Our background workers recursively traverse pages, checking status codes for every link.</p>
            </div>
            <div className="step-arrow">→</div>
            <div className="step-card">
              <div className="step-num">3</div>
              <h3>Export Opportunities</h3>
              <p>Analyze bad links, sort/filter by error type, and download clean reports to run outreach.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="testimonials">
        <div className="container">
          <div className="section-header">
            <h2>Loved by SEO professionals</h2>
            <p>Here is what our early users say about us.</p>
          </div>
          <div className="grid grid-2">
            <div className="card testimonial-card">
              <p className="quote">
                "Antilink saved our agency hours of manual site auditing. We found over 40 broken external links on a major target client site in under a minute."
              </p>
              <div className="author">
                <div className="author-avatar">👨‍💻</div>
                <div>
                  <h4>Sarah Jenkins</h4>
                  <p>SEO Lead, ScaleFlow Agency</p>
                </div>
              </div>
            </div>
            <div className="card testimonial-card">
              <p className="quote">
                "SSRF safety checks and robots.txt parsing make this the most compliant crawler I have used. I can confidently deploy it for all client reviews."
              </p>
              <div className="author">
                <div className="author-avatar">👩‍💻</div>
                <div>
                  <h4>Marcus Chen</h4>
                  <p>Founder, RankHustle</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="faq">
        <div className="container">
          <div className="section-header">
            <h2>Frequently Asked Questions</h2>
          </div>
          <div className="faq-list">
            {faqs.map((faq, index) => (
              <div key={index} className="faq-item card">
                <h3>{faq.q}</h3>
                <p>{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <style jsx>{`
        .home-container {
          display: flex;
          flex-direction: column;
          gap: 5rem;
          padding-bottom: 5rem;
        }

        .hero {
          padding: 6rem 0;
          background: radial-gradient(circle at top right, rgba(99, 102, 241, 0.05), transparent 50%);
          text-align: center;
          border-bottom: 1px solid var(--border-light);
        }

        .hero-content {
          max-width: 800px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .hero h1 {
          font-size: 3.5rem;
          line-height: 1.15;
          letter-spacing: -0.03em;
          margin-bottom: 1.5rem;
        }

        .hero-subtext {
          font-size: 1.25rem;
          color: var(--text-muted);
          max-width: 650px;
          margin-bottom: 2.5rem;
        }

        .scan-form {
          width: 100%;
          max-width: 600px;
          margin-bottom: 1rem;
        }

        .input-group {
          display: flex;
          gap: 0.75rem;
          background-color: var(--bg-card);
          padding: 0.45rem;
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-light);
          box-shadow: var(--shadow-lg);
        }

        .scan-input {
          border: none;
          flex: 1;
          font-size: 1.05rem;
          padding: 0.5rem 0.75rem;
        }

        .scan-input:focus {
          box-shadow: none;
        }

        .scan-btn {
          white-space: nowrap;
          padding: 0 1.5rem;
        }

        .error-text {
          color: var(--danger);
          font-size: 0.9rem;
          margin-top: 0.5rem;
          font-weight: 500;
        }

        .example-text {
          font-size: 0.9rem;
          color: var(--text-muted);
        }

        .example-link {
          color: var(--primary);
          cursor: pointer;
          text-decoration: underline;
        }

        .section-header {
          text-align: center;
          margin-bottom: 3rem;
        }

        .section-header h2 {
          font-size: 2.25rem;
          margin-bottom: 0.5rem;
        }

        .section-header p {
          color: var(--text-muted);
          font-size: 1.1rem;
        }

        .grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 2rem;
        }

        .grid-2 {
          grid-template-columns: repeat(2, 1fr);
        }

        @media (max-width: 768px) {
          .grid-2 {
            grid-template-columns: 1fr;
          }
          
          .hero h1 {
            font-size: 2.5rem;
          }
          
          .input-group {
            flex-direction: column;
            background: transparent;
            border: none;
            box-shadow: none;
            padding: 0;
          }

          .scan-input {
            border: 1px solid var(--border-light);
            border-radius: var(--radius-md);
            padding: 0.75rem 1rem;
          }
          
          .scan-btn {
            padding: 0.75rem;
            border-radius: var(--radius-md);
          }
        }

        .feature-card {
          text-align: left;
        }

        .feature-icon {
          font-size: 2rem;
          margin-bottom: 1rem;
        }

        .feature-card h3 {
          margin-bottom: 0.75rem;
        }

        .how-it-works {
          background-color: var(--bg-card);
          padding: 5rem 0;
          border-top: 1px solid var(--border-light);
          border-bottom: 1px solid var(--border-light);
        }

        .steps-container {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1.5rem;
        }

        @media (max-width: 768px) {
          .steps-container {
            flex-direction: column;
          }
          .step-arrow {
            display: none;
          }
        }

        .step-card {
          flex: 1;
          text-align: center;
          padding: 2rem;
        }

        .step-num {
          width: 3rem;
          height: 3rem;
          border-radius: var(--radius-full);
          background-color: var(--primary-light);
          color: var(--primary);
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 800;
          font-size: 1.25rem;
          margin: 0 auto 1.5rem;
        }

        .step-arrow {
          font-size: 2rem;
          color: var(--text-light);
          font-weight: 300;
        }

        .quote {
          font-style: italic;
          color: var(--text-muted);
          font-size: 1.1rem;
          margin-bottom: 1.5rem;
        }

        .author {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .author-avatar {
          font-size: 1.75rem;
        }

        .faq-list {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
          max-width: 800px;
          margin: 0 auto;
        }

        .faq-item {
          text-align: left;
        }

        .faq-item h3 {
          font-size: 1.2rem;
          margin-bottom: 0.5rem;
        }
      `}</style>
    </div>
  );
}
