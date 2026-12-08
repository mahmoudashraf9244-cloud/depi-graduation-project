import test from 'node:test'
import assert from 'node:assert/strict'
import { loginRateLimiterOptions } from './rateLimiters.js'

test('login throttling allows routine repeated admin testing within the window', () => {
  assert.equal(loginRateLimiterOptions.windowMs, 15 * 60 * 1000)
  assert.ok(loginRateLimiterOptions.limit >= 30)
})
