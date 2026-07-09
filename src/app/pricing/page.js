'use client';

import Link from 'next/link';

export default function Pricing() {
  const plans = [
    {
      name: 'Free Trial',
      price: '$0',
      period: 'forever',
      description: 'Audit small sites and test crawler compliance features.',
      features: [
        'Up to 20 pages crawled per scan',
        'SSRF protection validation',
        'Standard CSV export',
        'Basic anchor text reports',
        '1 scan concurrent slot'
      ],
      btnText: 'Start Scanning',
      btnLink: '/dashboard',
      popular: false
    },
    {
      name: 'Pro Marketer',
      price: '$49',
      period: 'per month',
      description: 'Perfect for freelance writers, builders, and SEO consultants.',
      features: [
        'Up to 500 pages crawled per scan',
        'SSRF protection validation',
        'CSV, JSON, and PDF report downloads',
        'Search & advanced multi-filters',
        '5 concurrent scan slots',
        'Saved audit reports history'
      ],
      btnText: 'Get Pro (Demo)',
      btnLink: '/dashboard',
      popular: true
    },
    {
      name: 'Agency Hub',
      price: '$149',
      period: 'per month',
      description: 'Designed for marketing agencies, directories, and outreach teams.',
      features: [
        'Unlimited pages crawled per scan',
        'White-label PDF report cards',
        'Priority concurrency queue slots',
        'Scheduled automatic crawls',
        'API keys access',
        'Team collaboration workspaces'
      ],
      btnText: 'Get Agency (Demo)',
      btnLink: '/dashboard',
      popular: false
    }
  ];

  return (
    <div className="container" style={{ padding: '6rem 1.5rem' }}>
      <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
        <span className="badge badge-info" style={{ marginBottom: '1rem' }}>Pricing Tiers</span>
        <h1 style={{ fontSize: '3rem', marginBottom: '1rem' }}>Flexible Plans for Growing Brands</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto' }}>
          Choose the standard plan suited to your link prospecting operations. Upgrades available at any time.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginBottom: '5rem', alignItems: 'stretch' }}>
        {plans.map((plan, idx) => (
          <div
            key={idx}
            className="card"
            style={{
              padding: '2.5rem 2rem',
              display: 'flex',
              flexDirection: 'column',
              position: 'relative',
              borderColor: plan.popular ? 'var(--primary)' : 'var(--border-light)',
              boxShadow: plan.popular ? 'var(--shadow-lg)' : 'var(--shadow-md)'
            }}
          >
            {plan.popular && (
              <span
                style={{
                  position: 'absolute',
                  top: '-12px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  backgroundColor: 'var(--primary)',
                  color: '#ffffff',
                  padding: '0.25rem 0.75rem',
                  borderRadius: '9999px',
                  fontSize: '0.75rem',
                  fontWeight: 'bold',
                  textTransform: 'uppercase'
                }}
              >
                Most Popular
              </span>
            )}

            <h3 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>{plan.name}</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>{plan.description}</p>
            
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.25rem', marginBottom: '2rem' }}>
              <span style={{ fontSize: '3rem', fontWeight: '800', fontFamily: 'var(--font-display)' }}>{plan.price}</span>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>/ {plan.period}</span>
            </div>

            <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 2.5rem 0', flex: 1 }}>
              {plan.features.map((feat, fIdx) => (
                <li key={fIdx} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginBottom: '0.85rem', fontSize: '0.9rem' }}>
                  <span style={{ color: 'var(--success)', fontWeight: 'bold' }}>✓</span>
                  <span>{feat}</span>
                </li>
              ))}
            </ul>

            <Link href={plan.btnLink} className={`btn ${plan.popular ? 'btn-primary' : 'btn-secondary'}`} style={{ width: '100%', textAlign: 'center' }}>
              {plan.btnText}
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
