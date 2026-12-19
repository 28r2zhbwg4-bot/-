// @polsia:framework-owned — DO NOT EDIT. Required by the deploy pipeline's healthcheck.
import { NextResponse } from 'next/server';

// Static export (GitHub Pages): serve /health as a pre-rendered JSON file.
export const dynamic = 'force-static';

export function GET() {
  return NextResponse.json({ status: 'healthy' });
}
