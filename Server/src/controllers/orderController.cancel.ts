import type { Response } from 'express'
import type { AuthenticatedRequest } from '../middleware/authMiddleware.js'
import { transitionOrderStatus } from '../services/orderWorkflow.js'

export async function cancelOrder(request: AuthenticatedRequest, response: Response) {
  try {
    const cancelledOrder = await transitionOrderStatus(
      String(request.params.orderId),
      'cancelled',
      request.user,
    )
    response.json({ data: cancelledOrder })
  } catch (error) {
    response
      .status(409)
      .json({ message: error instanceof Error ? error.message : 'Unable to cancel order' })
  }
}
