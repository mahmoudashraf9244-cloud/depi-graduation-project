export type OrderActor = { userId: string; role: 'customer' | 'admin' }

export function canAccessOrder(ownerId: string | null | undefined, actor?: OrderActor) {
  return Boolean(actor && (actor.role === 'admin' || (ownerId && ownerId === actor.userId)))
}

const transitions: Record<string, string[]> = {
  pending: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
}

export function canTransitionOrder(from: string, to: string) {
  return Boolean(transitions[from] && (from === to || transitions[from].includes(to)))
}
