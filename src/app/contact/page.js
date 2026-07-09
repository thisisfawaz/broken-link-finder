'use client';

import { useState } from 'react';

export default function Contact() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (name && email && message) {
      setSubmitted(true);
    }
  };

  return (
    <div className="container" style={{ padding: '6rem 1.5rem', maxWidth: '600px' }}>
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <span className="badge badge-info" style={{ marginBottom: '1rem' }}>Support Hub</span>
        <h1 style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>Contact Our Team</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>
          Have questions about crawl settings, bulk API plans, or pricing? Write to us.
        </p>
      </div>

      <div className="card" style={{ padding: '2.5rem' }}>
        {submitted ? (
          <div style={{ textAlign: 'center', padding: '2rem 0' }}>
            <span style={{ fontSize: '3rem' }}>✉️</span>
            <h3 style={{ marginTop: '1rem', marginBottom: '0.5rem' }}>Message Received!</h3>
            <p style={{ color: 'var(--text-muted)' }}>
              Thank you for reaching out. A support coordinator will reply to <strong>{email}</strong> shortly.
            </p>
            <button onClick={() => { setSubmitted(false); setName(''); setEmail(''); setMessage(''); }} className="btn btn-secondary" style={{ marginTop: '1.5rem' }}>
              Send Another Message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Name</label>
              <input
                type="text"
                required
                placeholder="Aria Bennett"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="form-input"
              />
            </div>
            
            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Email Address</label>
              <input
                type="email"
                required
                placeholder="aria@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="form-input"
              />
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Your Message</label>
              <textarea
                required
                rows={5}
                placeholder="Write your inquiry here..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="form-input"
                style={{ resize: 'vertical', fontFamily: 'inherit' }}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              Submit Inquiry
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
