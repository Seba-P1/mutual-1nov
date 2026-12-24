import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

// Fallback evaluated once per server build/process boot when no deploy SHA is injected.
const BOOT_VERSION = process.env.BUILD_TIMESTAMP ?? String(Date.now());

export function GET() {
  const version =
    process.env.COMMIT_REF ||
    process.env.DEPLOY_ID ||
    process.env.VERCEL_GIT_COMMIT_SHA ||
    process.env.NEXT_PUBLIC_BUILD_ID ||
    BOOT_VERSION;

  return NextResponse.json(
    { version },
    {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate',
      },
    },
  );
}
