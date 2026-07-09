import { NextResponse } from 'next/server';
import { activeScans } from '@/utils/crawler';

export async function POST(request) {
  try {
    const { scanId } = await request.json();
    if (!scanId) {
      return NextResponse.json({ error: 'scanId is required' }, { status: 400 });
    }

    const scanState = activeScans.get(scanId);
    if (!scanState) {
      return NextResponse.json({ error: 'Scan not found or expired' }, { status: 404 });
    }

    if (scanState.status === 'crawling') {
      scanState.status = 'cancelled';
      return NextResponse.json({ success: true, message: 'Scan cancelled successfully' });
    }

    return NextResponse.json({ success: false, message: `Scan cannot be cancelled because it is in state: ${scanState.status}` });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Server Error' }, { status: 500 });
  }
}
