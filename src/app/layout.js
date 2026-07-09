import './globals.css';
import Header from '@/components/Header';
import Link from 'next/link';

export const metadata = {
  title: 'Antilink - Broken Link Opportunity Finder',
  description: 'Instantly crawl, audit and discover broken link building opportunities on public websites.',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Header />
        
        <main style={{ flex: 1 }}>{children}</main>

        <footer className="footer">
          <div className="container">
            <div className="footer-grid">
              <div className="footer-col">
                <Link href="/" className="logo" style={{ marginBottom: '1.25rem' }}>
                  <div className="logo-icon">
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
                      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
                    </svg>
                  </div>
                  <span>Antilink</span>
                </Link>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', maxWidth: '280px' }}>
                  The broken link opportunity finder built for writers, marketers, SEO specialists, and agency professionals.
                </p>
              </div>
              <div className="footer-col">
                <h4>Product</h4>
                <ul>
                  <li><Link href="/features">Features</Link></li>
                  <li><Link href="/pricing">Pricing</Link></li>
                  <li><Link href="/docs">Documentation</Link></li>
                </ul>
              </div>
              <div className="footer-col">
                <h4>Resources</h4>
                <ul>
                  <li><Link href="/blog">Blog</Link></li>
                  <li><Link href="/about">About Us</Link></li>
                  <li><Link href="/contact">Contact</Link></li>
                </ul>
              </div>
              <div className="footer-col">
                <h4>Legal</h4>
                <ul>
                  <li><Link href="/privacy">Privacy Policy</Link></li>
                  <li><Link href="/terms">Terms of Service</Link></li>
                </ul>
              </div>
            </div>
            <div className="footer-bottom">
              <p>&copy; {new Date().getFullYear()} Antilink SaaS. All rights reserved.</p>
              <div style={{ display: 'flex', gap: '1.5rem' }}>
                <a href="#" className="footer-social-link">Twitter</a>
                <a href="#" className="footer-social-link">GitHub</a>
                <a href="#" className="footer-social-link">LinkedIn</a>
              </div>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
