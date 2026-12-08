import test from 'node:test'
import assert from 'node:assert/strict'
import type { Response } from 'express'
import type { AuthenticatedRequest } from '../middleware/authMiddleware.js'
import { createOrder } from './orderController.js'

test('admin accounts cannot place customer orders', async () => {
  let status = 200
  const response = {
    status(code: number) {
      status = code
      return this
    },
    json() {
      return this
    },
  } as unknown as Response
  await createOrder(
    { user: { userId: 'admin-test', role: 'admin' }, body: {} } as AuthenticatedRequest,
    response,
  )
  assert.equal(status, 403)
})

test('invalid quantities return a client error before starting a database transaction', async () => {
  for (const quantity of [-1, 0, 1.5, '2', null]) {
    let status = 200
    let body: unknown
    const response = {
      status(code: number) {
        status = code
        return this
      },
      json(value: unknown) {
        body = value
        return this
      },
    } as unknown as Response
    await createOrder(
      {
        body: { items: [{ productId: 'test', quantity }], shippingAddress: {} },
      } as AuthenticatedRequest,
      response,
    )
    assert.equal(status, 400)
    assert.ok(body)
  }
})
