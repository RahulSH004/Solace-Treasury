import NextAuth from 'next-auth'
import type { NextRequest } from 'next/server'
import { authOptions } from '@/app/lib/auth/options'

const handler = NextAuth(authOptions)
export { handler as GET }

export async function POST(request: NextRequest, context: RouteContext<'/api/auth/[...nextauth]'>) {
  const { nextauth } = await context.params
  if (nextauth[0] === 'signin' && nextauth[1] === 'github' && request.nextUrl.search) {
    return Response.json({ error: 'Unexpected GitHub authorization parameters' }, { status: 400 })
  }
  return handler(request, context)
}
