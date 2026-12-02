import { NextResponse } from 'next/server'

export async function GET() {
  return NextResponse.json(
    { error: 'Repository setup is unavailable until GitHub App installation support is ready.' },
    { status: 503 },
  )
}
