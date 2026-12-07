export type OrderLine = { unitPrice: number; quantity: number }

export function validateOrderQuantity(quantity: number) {
  if (!Number.isInteger(quantity) || quantity <= 0)
    throw new Error('Quantity must be a positive integer')
}

export function calculateOrderTotal(lines: OrderLine[]) {
  lines.forEach((line) => validateOrderQuantity(line.quantity))
  return lines.reduce((total, line) => total + line.unitPrice * line.quantity, 0)
}
