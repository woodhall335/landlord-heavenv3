import { NextResponse } from 'next/server';
import { getRegionalTenancySamplePdfHref, regionalTenancySamples } from '@/lib/marketing/regional-tenancy-samples';

export async function GET(request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const sample = regionalTenancySamples.find((entry) => entry.legacyFile === file);
  const pdfHref = sample && getRegionalTenancySamplePdfHref(sample);
  if (!pdfHref) {
    return new Response(null, { status: 404 });
  }

  return NextResponse.redirect(new URL(pdfHref, request.url), {
    status: 307,
    headers: { 'Cache-Control': 'no-store' },
  });
}
