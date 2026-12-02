const assert = require('node:assert/strict')
const { spawn } = require('node:child_process')
const { createHash, randomInt, randomBytes } = require('node:crypto')
const { createServer } = require('node:http')
const { once } = require('node:events')
const { setTimeout: delay } = require('node:timers/promises')
const { test } = require('node:test')
const { Client } = require('pg')
const { decode } = require('next-auth/jwt')

const digest = value => createHash('sha256').update(value).digest('base64url')

test('Phase 4A GitHub App authentication through the NextAuth HTTP endpoints', { timeout: 45_000 }, async t => {
  const database = new URL(process.env.DATABASE_URL)
  assert.equal(database.host, '127.0.0.1:55433')
  assert.equal(database.pathname, '/solace_dev')
  assert.equal(database.username, 'solace_dev')
  assert.equal(database.search + database.hash, '')
  const client = new Client({ connectionString: database.href })
  await client.connect()
  t.after(() => client.end())

  const firstId = randomInt(1_000_000_000_000, 2_000_000_000_000)
  const secondId = firstId + 1
  const failedId = firstId + 2
  const appSecret = 'phase4a-mock-client-secret'
  const providerToken = 'phase4a-mock-access-token'
  const refreshToken = 'phase4a-mock-refresh-token'
  const flows = new Map()
  let exchangeCount = 0
  let profileCount = 0
  const mock = createServer(async (req, res) => {
    res.setHeader('Content-Type', 'application/json')
    if (req.method === 'POST' && req.url === '/login/oauth/access_token') {
      exchangeCount++
      let body = ''
      for await (const chunk of req) body += chunk
      const form = new URLSearchParams(body)
      const code = form.get('code')
      const flow = flows.get(code)
      if (flow && !flow.exchanged && form.get('client_secret') === appSecret &&
          form.get('client_id') === 'phase4a-mock-client' &&
          form.get('redirect_uri') === origin + '/api/auth/callback/github' &&
          digest(form.get('code_verifier') ?? '') === flow.challenge) {
        flow.exchanged = true
        return res.end(JSON.stringify({
          access_token: providerToken + code, token_type: 'bearer', refresh_token: refreshToken,
        }))
      }
      res.statusCode = 400
      return res.end(JSON.stringify({ error: 'invalid_grant', error_description: providerToken }))
    }
    const token = req.headers.authorization?.replace(/^bearer /i, 'Bearer ')
    if (req.method === 'GET' && req.url === '/user' && token?.startsWith('Bearer ' + providerToken)) {
      profileCount++
      const flow = flows.get(token.slice(('Bearer ' + providerToken).length))
      if (flow) return res.end(JSON.stringify(flow.profile))
    }
    res.statusCode = 404
    res.end('{}')
  })
  mock.listen(0, '127.0.0.1')
  await once(mock, 'listening')
  t.after(() => {
    mock.close()
    mock.closeAllConnections()
  })

  const appPort = process.env.SOLACE_TEST_PORT ?? '3413'
  assert.match(appPort, /^\d+$/)
  const origin = 'http://127.0.0.1:' + appPort
  const secret = randomBytes(32).toString('hex')
  const app = spawn(process.execPath, [
    '--require', require.resolve('./github-auth-mock.cjs'),
    require.resolve('next/dist/bin/next'), 'start', '--hostname', '127.0.0.1', '--port', appPort,
  ], { env: {
    ...process.env,
    NEXTAUTH_URL: origin,
    NEXTAUTH_SECRET: secret,
    GITHUB_APP_CLIENT_ID: 'phase4a-mock-client',
    GITHUB_APP_CLIENT_SECRET: appSecret,
    SOLACE_TEST_GITHUB_ORIGIN: 'http://127.0.0.1:' + mock.address().port,
  }, stdio: ['ignore', 'pipe', 'pipe'] })
  t.after(async () => {
    if (app.exitCode !== null || app.signalCode !== null) return
    const closed = once(app, 'exit')
    app.kill('SIGKILL')
    await closed
  })
  let logs = ''
  for (const stream of [app.stdout, app.stderr]) stream.on('data', chunk => { logs += chunk })
  let ready = false
  for (let attempt = 0; attempt < 100 && app.exitCode === null; attempt++) {
    try {
      const response = await fetch(origin + '/api/auth/providers', { signal: AbortSignal.timeout(2_000) })
      if (response.ok && (await response.json()).github?.id === 'github') {
        ready = true
        break
      }
    } catch {}
    await delay(100)
  }
  assert.equal(ready, true, 'Next.js did not start with the mocked GitHub provider')

  function browser() {
    const cookies = new Map()
    return {
      cookies,
      async request(path, options = {}) {
        const res = await fetch(origin + path, {
          ...options, redirect: 'manual', signal: AbortSignal.timeout(5_000),
          headers: { ...options.headers, cookie: [...cookies.values()].join('; ') },
        }).catch(error => {
          throw new Error(`Request failed for ${path.split('?')[0]} (${error.name}). Exchanges: ${exchangeCount}; profiles: ${profileCount}`)
        })
        for (const cookie of res.headers.getSetCookie()) {
          const pair = cookie.split(';', 1)[0]
          const name = pair.slice(0, pair.indexOf('='))
          if (pair.endsWith('=')) cookies.delete(name)
          else cookies.set(name, pair)
        }
        return res
      },
    }
  }
  async function begin(profile) {
    const instance = browser()
    const csrf = await (await instance.request('/api/auth/csrf')).json()
    const res = await instance.request('/api/auth/signin/github', {
      method: 'POST', body: new URLSearchParams({ csrfToken: csrf.csrfToken, callbackUrl: origin, json: 'true' }),
    })
    const url = new URL((await res.json()).url)
    assert.equal(url.origin, 'https://github.com')
    assert.equal(url.searchParams.get('redirect_uri'), origin + '/api/auth/callback/github')
    assert.equal(url.searchParams.get('code_challenge_method'), 'S256')
    assert.equal(url.searchParams.has('scope'), false)
    const state = url.searchParams.get('state')
    const challenge = url.searchParams.get('code_challenge')
    assert.ok(state && challenge)
    const code = 'phase4a-code-' + randomBytes(8).toString('hex')
    flows.set(code, { profile, challenge })
    return { ...instance, code, state, callback: '/api/auth/callback/github' }
  }
  async function finish(flow, params = { code: flow.code, state: flow.state }) {
    const callback = await flow.request(flow.callback + '?' + new URLSearchParams(params))
    await callback.body?.cancel()
    return (await flow.request('/api/auth/session')).json()
  }

  const concurrent = await Promise.all([
    begin({ id: firstId, login: 'phase4a-original' }),
    begin({ id: firstId, login: 'phase4a-original', email: null }),
  ])
  const [first, parallel] = await Promise.all(concurrent.map(flow => finish(flow)))
  const authErrors = logs.match(/\[auth\] [A-Z_]+/g) ?? []
  assert.deepEqual(Object.keys(first).sort(), ['expires', 'user'],
    `Exchanges: ${exchangeCount}; profiles: ${profileCount}; errors: ${authErrors.join(', ')}`)
  assert.deepEqual(Object.keys(first.user).sort(), ['id', 'name'])
  assert.equal(first.user.name, 'phase4a-original')
  assert.equal(first.user.id, parallel.user.id)
  assert.ok(Math.abs(Date.parse(first.expires) - Date.now() - 8 * 3600_000) < 10_000)

  const sessionCookie = concurrent[0].cookies.get('next-auth.session-token')
  assert.ok(sessionCookie)
  const claims = await decode({ secret, token: sessionCookie.split('=')[1] })
  assert.deepEqual(Object.keys(claims).sort(), [
    'absoluteExpiresAt', 'exp', 'githubLogin', 'iat', 'jti', 'sessionVersion', 'sub',
  ])
  assert.equal(claims.sub, first.user.id)
  assert.equal(claims.sessionVersion, 0)
  assert.equal(claims.absoluteExpiresAt * 1000, Date.parse(first.expires))

  const repeat = await finish(await begin({ id: firstId, login: 'phase4a-original' }))
  const renamed = await finish(await begin({ id: firstId, login: 'phase4a-renamed' }))
  const reused = await finish(await begin({ id: secondId, login: 'phase4a-original' }))
  assert.equal(repeat.user.id, first.user.id)
  assert.deepEqual(renamed.user, { id: first.user.id, name: 'phase4a-renamed' })
  assert.notEqual(reused.user.id, first.user.id)

  const invalidProfile = { id: failedId, login: 'phase4a-should-not-exist' }
  const denied = await begin(invalidProfile)
  const invalidState = await begin(invalidProfile)
  const missingPkce = await begin(invalidProfile)
  const wrongPkce = await begin(invalidProfile)
  const expectedExchanges = exchangeCount
  assert.deepEqual(await finish(denied, { error: 'access_denied', error_description: appSecret, state: denied.state }), {})
  assert.deepEqual(await finish(invalidState, { code: invalidState.code, state: 'wrong' }), {})
  for (const name of missingPkce.cookies.keys()) {
    if (name.includes('code_verifier')) missingPkce.cookies.delete(name)
  }
  assert.deepEqual(await finish(missingPkce), {})
  assert.equal(exchangeCount, expectedExchanges)

  flows.get(wrongPkce.code).challenge = digest('wrong verifier')
  const expectedProfiles = profileCount
  assert.deepEqual(await finish(wrongPkce), {})
  assert.equal(exchangeCount, expectedExchanges + 1)
  assert.equal(profileCount, expectedProfiles)
  assert.deepEqual(await finish(await begin({ id: failedId, email: 'ignored@example.test' })), {})
  assert.deepEqual(await finish(await begin({ id: failedId, login: 'phase4a-db-failure' })), {})
  assert.match(logs, /\[auth\]/)
  for (const credential of [appSecret, providerToken, refreshToken, 'phase4a_sensitive_database_error', ...flows.keys()]) {
    assert.equal(logs.includes(credential), false, 'Sensitive fixture data leaked into the application log')
  }

  const result = await client.query(
    'SELECT id, "githubId", "githubLogin", "sessionVersion" FROM "User" WHERE "githubId" = ANY($1) ORDER BY "githubId"',
    [[firstId, secondId, failedId].map(String)],
  )
  assert.deepEqual(result.rows, [
    { id: first.user.id, githubId: String(firstId), githubLogin: 'phase4a-renamed', sessionVersion: 0 },
    { id: reused.user.id, githubId: String(secondId), githubLogin: 'phase4a-original', sessionVersion: 0 },
  ])
  assert.equal((await browser().request('/api/auth/signin/github?scope=repo', { method: 'POST' })).status, 400)
  assert.equal((await browser().request('/api/github/repos')).status, 503)
  assert.equal((await browser().request('/api/teams', { method: 'PATCH' })).status, 405)
  assert.equal((await browser().request('/api/teams', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ adminWallet: 'fixture', githubAccessToken: providerToken }),
  })).status, 400)
})
