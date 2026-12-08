export async function isServiceHealthy(url) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(1200) })
    return response.ok
  } catch {
    return false
  }
}

export async function selectServicesToStart(services, probe = isServiceHealthy) {
  const running = await Promise.all(services.map(({ healthUrl }) => probe(healthUrl)))
  return services.filter((_, index) => !running[index])
}
