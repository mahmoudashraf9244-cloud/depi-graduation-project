import { concurrently } from 'concurrently'
import { isServiceHealthy, selectServicesToStart } from './devServices.mjs'

const services = [
  {
    name: 'api',
    healthUrl: 'http://localhost:5000/api/health',
    command: 'npm run dev:api',
  },
  {
    name: 'web',
    healthUrl: 'http://localhost:5173/',
    command: 'npm run dev:web',
  },
]

const pending = await selectServicesToStart(services)
for (const service of services) {
  const alreadyRunning = !pending.includes(service)
  if (alreadyRunning)
    console.log(`[${service.name}] already running at ${service.healthUrl}; skipping`)
}

if (pending.length === 0) {
  console.log('Nova Space is already running.')
} else {
  const { result } = concurrently(
    pending.map(({ name, command }) => ({ name, command })),
    { prefix: 'name', killOthersOn: ['failure'] },
  )

  try {
    await result
  } catch {
    process.exitCode = 1
  }
}
