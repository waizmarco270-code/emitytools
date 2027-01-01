import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    status: 'healthy',
    product: 'EmityTools API',
    parentBrand: 'EmityGate',
    founder: 'WaizMarco',
    timestamp: new Date().toISOString(),
  });
}
