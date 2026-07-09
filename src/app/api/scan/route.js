import { NextResponse } from 'next/server';
import { runCrawl, activeScans } from '@/utils/crawler';
import crypto from 'crypto';

export async function POST(request) {
  try {
    const { url, limit = 100 } = await request.json();
    if (!url) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 });
    }

    // Clean up oldest scans if map exceeds capacity
    if (activeScans.size > 20) {
      const keys = Array.from(activeScans.keys());
      // delete the oldest 5
      for (let i = 0; i < 5; i++) {
        activeScans.delete(keys[i]);
      }
    }

    const scanId = crypto.randomUUID();
    
    // Validate target URL format and basic rules before initiating
    if (!/^https?:\/\//i.test(url)) {
      return NextResponse.json({ error: 'URL must start with http:// or https://' }, { status: 400 });
    }

    // Fire off async crawl process
    runCrawl(scanId, url, { limit: parseInt(limit, 10) || 100 }).catch(err => {
      console.error(`Error running scan ${scanId}:`, err);
    });

    return NextResponse.json({ scanId, status: 'started' });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Server Error' }, { status: 500 });
  }
}
