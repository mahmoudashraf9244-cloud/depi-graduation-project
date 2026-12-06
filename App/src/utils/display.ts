export function orderReference(id: string) { return `#${id.replace(/[^a-z0-9]/gi, '').slice(-8).toUpperCase()}` }
