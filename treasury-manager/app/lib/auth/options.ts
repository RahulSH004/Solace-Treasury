import 'server-only'
import type { NextAuthOptions } from 'next-auth'
import type { OAuthConfig } from 'next-auth/providers/oauth'
import { prisma } from '@/app/lib/prisma'

import { sessionLifetime, validateSession } from './session'

function configuredOrigin() {
  const value = process.env.NEXTAUTH_URL
  if (!value) return null
  try {
    const url = new URL(value)
    if (value !== url.origin && value !== url.origin + '/') return null
    if (url.protocol === 'https:' ||
        (url.protocol === 'http:' && ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname))) {
      return url
    }
  } catch {
    return null
  }
  return null
}

export const authOrigin = configuredOrigin()
const clientId = process.env.GITHUB_APP_CLIENT_ID
const clientSecret = process.env.GITHUB_APP_CLIENT_SECRET

function githubApp(clientId: string, clientSecret: string): OAuthConfig<unknown> {
  return {
    id: 'github',
    name: 'GitHub',
    type: 'oauth',
    clientId,
    clientSecret,
    issuer: 'https://github.com/login/oauth',
    authorization: { url: 'https://github.com/login/oauth/authorize', params: { scope: undefined } },
    token: 'https://github.com/login/oauth/access_token',
    userinfo: 'https://api.github.com/user',
    client: { token_endpoint_auth_method: 'client_secret_post' },
    checks: ['state', 'pkce'],
    profile(profile) {
      if (typeof profile !== 'object' || profile === null ||
          !('id' in profile) || typeof profile.id !== 'number' ||
          !Number.isSafeInteger(profile.id) || profile.id <= 0 ||
          !('login' in profile) || typeof profile.login !== 'string' ||
          !/^[a-zA-Z0-9][a-zA-Z0-9-]{0,99}$/.test(profile.login)) {
        throw new Error('Invalid GitHub profile')
      }
      return { id: String(profile.id), name: profile.login }
    },
  }
}

export const authOptions: NextAuthOptions = {
  providers: clientId && clientSecret ? [githubApp(clientId, clientSecret)] : [],
  secret: process.env.NEXTAUTH_SECRET,
  useSecureCookies: authOrigin?.protocol === 'https:',
  session: { strategy: 'jwt', maxAge: sessionLifetime },
  logger: {
    error(code) { console.error('[auth]', code) },
    warn(code) { console.warn('[auth]', code) },
    debug() {},
  },
  callbacks: {
    redirect({ url }) {
      if (!authOrigin) return '/'
      try {
        const destination = new URL(url, authOrigin)
        if (destination.origin === authOrigin.origin && !destination.username && !destination.password) {
          return destination.href
        }
      } catch {
        return authOrigin.origin
      }
      return authOrigin.origin
    },
    async jwt({ token, account, user }) {
      if (account) {
        if (account.provider !== 'github' || !user?.name) {
          throw new Error('Invalid sign-in identity')
        }
        const solaceUser = await prisma.user.upsert({
          where: { githubId: account.providerAccountId },
          create: { githubId: account.providerAccountId, githubLogin: user.name },
          update: { githubLogin: user.name },
          select: { id: true, githubLogin: true, sessionVersion: true },
        })
        return {
          sub: solaceUser.id,
          githubLogin: solaceUser.githubLogin,
          sessionVersion: solaceUser.sessionVersion,
          absoluteExpiresAt: Math.floor(Date.now() / 1000) + sessionLifetime,
        }
      }
      return validateSession(token)
    },
    async session({ token }) {
      return {
        user: { id: token.sub!, name: token.githubLogin! },
        expires: new Date(token.absoluteExpiresAt! * 1000).toISOString(),
      }
    },
  },
}
