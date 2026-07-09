import { NextResponse } from 'next/server';
import { activeScans } from '@/utils/crawler';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const scanId = searchParams.get('scanId');

    if (!scanId) {
      return NextResponse.json({ error: 'scanId is required' }, { status: 400 });
    }

    const scanState = activeScans.get(scanId);
    if (!scanState) {
      return NextResponse.json({ error: 'Scan not found or expired' }, { status: 404 });
    }

    return NextResponse.json(scanState);
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Server Error' }, { status: 500 });
  }
}
