// Loaded only by the local authentication integration test's Next.js process.
const http = require('node:http')
const https = require('node:https')
const { Client } = require('pg')

const request = https.request
https.request = function (target, options, ...args) {
  if (typeof target !== 'string' && !(target instanceof URL)) {
    return request.call(this, target, options, ...args)
  }
  const url = new URL(target)
  if (url.hostname === 'github.com' || url.hostname === 'api.github.com') {
    const mock = new URL(url.pathname + url.search, process.env.SOLACE_TEST_GITHUB_ORIGIN)
    const { agent, ...requestOptions } = options
    return http.request(mock, requestOptions, ...args)
  }
  return request.call(this, target, options, ...args)
}

const query = Client.prototype.query
Client.prototype.query = function (config, ...args) {
  if (typeof config?.text === 'string' && config.text.includes('INSERT INTO "public"."User"') &&
      config.values?.includes('phase4a-db-failure')) {
    return query.call(this, { ...config, text: 'SELECT phase4a_sensitive_database_error()', values: [] }, ...args)
  }
  if (typeof config?.text === 'string' && config.text.includes('"public"."User"') &&
      (config.values?.includes('c' + '1'.repeat(24)) ||
       (config.text.startsWith('UPDATE') && config.values?.includes(42)))) {
    return query.call(this, { ...config, text: 'SELECT phase4b_sensitive_database_error()', values: [] }, ...args)
  }
  return query.call(this, config, ...args)
}
