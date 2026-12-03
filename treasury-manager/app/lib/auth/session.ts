import 'server-only'
import type { JWT } from 'next-auth/jwt'
import { prisma } from '@/app/lib/prisma'

export const sessionLifetime = 8 * 60 * 60

const claimKeys = new Set(['sub', 'githubLogin', 'sessionVersion', 'absoluteExpiresAt', 'iat', 'exp', 'jti'])

export function readSessionClaims(token: JWT | null | undefined) {
  if (!token || Object.keys(token).some(key => !claimKeys.has(key))) return null

  const { sub, githubLogin, sessionVersion, absoluteExpiresAt } = token
  const now = Math.floor(Date.now() / 1000)
  if (typeof sub !== 'string' || !/^c[a-z0-9]{24}$/.test(sub) ||
      typeof githubLogin !== 'string' || githubLogin.length === 0 ||
      typeof sessionVersion !== 'number' || !Number.isSafeInteger(sessionVersion) || sessionVersion < 0 ||
      typeof absoluteExpiresAt !== 'number' || !Number.isSafeInteger(absoluteExpiresAt) ||
      absoluteExpiresAt <= now || absoluteExpiresAt > now + sessionLifetime) return null

  return { userId: sub, sessionVersion, absoluteExpiresAt }
}

export async function validateSession(token: JWT) {
  const claims = readSessionClaims(token)
  if (!claims) throw new Error('Invalid application session')

  const user = await prisma.user.findUnique({
    where: { id: claims.userId },
    select: { githubLogin: true, sessionVersion: true },
  })
  if (!user || user.sessionVersion !== claims.sessionVersion ||
      claims.absoluteExpiresAt <= Math.floor(Date.now() / 1000)) {
    throw new Error('Invalid application session')
  }

  return { ...token, githubLogin: user.githubLogin }
}

export async function revokeSession(token: JWT | null | undefined) {
  const claims = readSessionClaims(token)
  if (!claims) return

  // A stale cookie cannot revoke a newer login. Concurrent requests can increment only once.
  await prisma.user.updateMany({
    where: { id: claims.userId, sessionVersion: claims.sessionVersion },
    data: { sessionVersion: { increment: 1 } },
  })
}
