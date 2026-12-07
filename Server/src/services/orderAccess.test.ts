import test from 'node:test'
import assert from 'node:assert/strict'
import { canAccessOrder, canTransitionOrder } from './orderAccess.js'

test('guest orders are accessible only to admins, never arbitrary customers', () => {
  assert.equal(canAccessOrder(null, { userId: 'customer-a', role: 'customer' }), false)
  assert.equal(canAccessOrder(null, { userId: 'admin-a', role: 'admin' }), true)
  assert.equal(canAccessOrder('customer-a', { userId: 'customer-b', role: 'customer' }), false)
  assert.equal(canAccessOrder('customer-a', { userId: 'customer-a', role: 'customer' }), true)
  assert.equal(canAccessOrder('customer-a', undefined), false)
})

test('only valid fulfillment transitions are allowed; terminal orders cannot reopen', () => {
  assert.equal(canTransitionOrder('pending', 'processing'), true)
  assert.equal(canTransitionOrder('processing', 'cancelled'), true)
  assert.equal(canTransitionOrder('shipped', 'delivered'), true)
  assert.equal(canTransitionOrder('cancelled', 'pending'), false)
  assert.equal(canTransitionOrder('delivered', 'cancelled'), false)
  assert.equal(canTransitionOrder('pending', 'delivered'), false)
  assert.equal(canTransitionOrder('shipped', 'processing'), false)
  assert.equal(canTransitionOrder('cancelled', 'cancelled'), true)
})
