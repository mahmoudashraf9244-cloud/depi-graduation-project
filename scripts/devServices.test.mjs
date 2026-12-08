import assert from 'node:assert/strict'
import test from 'node:test'
import { selectServicesToStart } from './devServices.mjs'

test('starts only the API when the storefront is already running', async () => {
  const services = [
    { name: 'api', healthUrl: 'http://localhost:5000/api/health' },
    { name: 'web', healthUrl: 'http://localhost:5173/' },
  ]

  const pending = await selectServicesToStart(services, async (url) => url.includes(':5173'))

  assert.deepEqual(
    pending.map(({ name }) => name),
    ['api'],
  )
})

test('starts nothing when both application services are already running', async () => {
  const services = [
    { name: 'api', healthUrl: 'http://localhost:5000/api/health' },
    { name: 'web', healthUrl: 'http://localhost:5173/' },
  ]

  const pending = await selectServicesToStart(services, async () => true)

  assert.deepEqual(pending, [])
})
