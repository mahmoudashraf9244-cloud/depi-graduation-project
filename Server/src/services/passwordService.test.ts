import assert from 'node:assert/strict'
import test from 'node:test'
import { hashPassword, verifyPassword } from './passwordService.js'

test('verifies a password against its own hash', async () => {
  const hash = await hashPassword('correct-horse-battery-staple')
  assert.equal(await verifyPassword('correct-horse-battery-staple', hash), true)
})

test('rejects a wrong password', async () => {
  const hash = await hashPassword('correct-horse-battery-staple')
  assert.equal(await verifyPassword('wrong-password', hash), false)
})

// a malformed stored hash (missing the salt:key split) must fail closed, not throw
test('rejects a malformed stored hash instead of throwing', async () => {
  assert.equal(await verifyPassword('anything', 'not-a-valid-hash'), false)
})
