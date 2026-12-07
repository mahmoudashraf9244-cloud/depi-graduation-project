import assert from 'node:assert/strict'
import test from 'node:test'
import { calculateOrderTotal, validateOrderQuantity } from './orderRules.js'

test('calculates order total from unit prices and quantities', () => {
  assert.equal(
    calculateOrderTotal([
      { unitPrice: 100, quantity: 2 },
      { unitPrice: 50, quantity: 1 },
    ]),
    250,
  )
})

test('rejects zero or negative order quantities', () => {
  assert.throws(() => validateOrderQuantity(0), /quantity/i)
  assert.throws(() => validateOrderQuantity(-1), /quantity/i)
})
