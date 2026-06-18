import { Router, type Response } from 'express'
import {
  createNewOrder,
  getOrderById,
  getUserOrders,
  cancelOrderById,
  confirmOrderById,
  completeOrderById,
  rejectOrderById,
  pickupOrderById,
  returnOrderById,
  OrderServiceError,
  getOrderByNo,
} from '@/api/services/orderService.js'
import { findToolById } from '@/api/repositories/toolRepository.js'
import { findUserById } from '@/api/repositories/userRepository.js'
import { getToolAverageRating, getToolReviewCount } from '@/api/repositories/reviewRepository.js'
import { authMiddleware, adminMiddleware, type AuthRequest } from '@/api/middleware/auth.js'
import type { CreateOrderRequest, OrderStatus } from '@/shared/types.js'
import { success, error } from '@/api/utils/response.js'
import { snakeToCamel, camelToSnake } from '@/api/utils/transform.js'

const router = Router()

function transformTool(tool: Record<string, unknown>): Record<string, unknown> {
  const transformed = snakeToCamel(tool) as Record<string, unknown>
  if (transformed.pricePerDay !== undefined) {
    transformed.price = transformed.pricePerDay
    transformed.priceUnit = 'day'
  }
  if (transformed.imageUrl !== undefined) {
    transformed.coverImage = transformed.imageUrl
    delete transformed.imageUrl
  }
  if (transformed.name !== undefined) {
    transformed.title = transformed.name
    delete transformed.name
  }
  return transformed
}

function transformOrder(order: Record<string, unknown>): Record<string, unknown> {
  const transformed = snakeToCamel(order) as Record<string, unknown>
  if (transformed.totalPrice !== undefined) {
    transformed.totalAmount = transformed.totalPrice
  }
  if (transformed.startDate !== undefined) {
    transformed.rentalStartDate = transformed.startDate
  }
  if (transformed.endDate !== undefined) {
    transformed.rentalEndDate = transformed.endDate
  }
  if (transformed.pickupMethod !== undefined) {
    transformed.paymentMethod = transformed.pickupMethod === 'delivery' ? 'delivery' : 'pickup'
  }
  if (transformed.remark !== undefined) {
    transformed.notes = transformed.remark
  }
  if (transformed.address !== undefined) {
    transformed.deliveryAddress = transformed.address
  }
  if (transformed.userId !== undefined) {
    transformed.buyerId = transformed.userId
    delete transformed.userId
  }
  if (transformed.pickupPhotosJson !== undefined && transformed.pickupPhotosJson !== null) {
    try {
      transformed.pickupPhotos = JSON.parse(transformed.pickupPhotosJson as string)
    } catch {
      transformed.pickupPhotos = []
    }
    delete transformed.pickupPhotosJson
  }
  if (transformed.returnPhotosJson !== undefined && transformed.returnPhotosJson !== null) {
    try {
      transformed.returnPhotos = JSON.parse(transformed.returnPhotosJson as string)
    } catch {
      transformed.returnPhotos = []
    }
    delete transformed.returnPhotosJson
  }
  if (transformed.depositRefunded !== undefined) {
    transformed.depositRefunded = transformed.depositRefunded === 1 || transformed.depositRefunded === true
  }
  if (transformed.toolId !== undefined) {
    const tool = findToolById(transformed.toolId as number)
    if (tool) {
      const avgRating = getToolAverageRating(tool.id)
      const reviewCount = getToolReviewCount(tool.id)
      const toolWithRating = {
        ...tool,
        average_rating: Math.round(avgRating * 10) / 10,
        review_count: reviewCount,
      }
      const transformedTool = transformTool(toolWithRating as unknown as Record<string, unknown>) as Record<string, unknown>
      const owner = findUserById(tool.owner_id)
      if (owner) {
        const ownerTransformed = snakeToCamel(owner) as Record<string, unknown>
        delete ownerTransformed.passwordHash
        transformedTool.owner = ownerTransformed
        transformed.sellerId = tool.owner_id
      }
      transformed.tool = transformedTool
    }
  }
  return transformed
}

function transformPaginatedOrders(result: { items: Record<string, unknown>[]; total: number; page: number; pageSize: number; totalPages: number }): Record<string, unknown> {
  return {
    items: result.items.map((item) => transformOrder(item)),
    total: result.total,
    page: result.page,
    pageSize: result.pageSize,
    totalPages: result.totalPages,
  }
}

router.get('/', authMiddleware, (req: AuthRequest, res: Response): void => {
  try {
    const page = req.query.page ? Number(req.query.page) : 1
    const pageSize = req.query.page_size ? Number(req.query.page_size) : 10
    const status = req.query.status as OrderStatus | undefined

    const result = getUserOrders(req.user!.id, page, pageSize, status)
    const transformed = transformPaginatedOrders(snakeToCamel(result) as { items: Record<string, unknown>[]; total: number; page: number; pageSize: number; totalPages: number })
    success(res, transformed, '获取成功')
  } catch {
    error(res, '获取订单列表失败', 500)
  }
})

router.post('/', authMiddleware, (req: AuthRequest, res: Response): void => {
  try {
    const body = camelToSnake(req.body) as Record<string, unknown>
    const data = {
      ...body,
      tool_id: body.toolId || body.tool_id,
      start_date: body.startDate || body.start_date,
      end_date: body.endDate || body.end_date,
      pickup_method: body.pickupMethod || body.pickup_method || 'pickup',
      address: body.address || body.deliveryAddress,
      remark: body.remark || body.notes,
    } as unknown as CreateOrderRequest
    const order = createNewOrder(req.user!.id, data)
    const transformed = transformOrder(order as unknown as Record<string, unknown>)
    success(res, transformed, '创建成功')
  } catch (err) {
    if (err instanceof OrderServiceError) {
      error(res, err.message, err.statusCode)
    } else {
      error(res, '创建订单失败', 500)
    }
  }
})

router.get('/:id', authMiddleware, (req: AuthRequest, res: Response): void => {
  try {
    const id = Number(req.params.id)
    const order = getOrderById(id)

    if (!order) {
      error(res, '订单不存在', 404)
      return
    }

    if (order.user_id !== req.user!.id && req.user!.role !== 'admin') {
      const tool = findToolById(order.tool_id)
      if (!tool || tool.owner_id !== req.user!.id) {
        error(res, '无权查看他人订单', 403)
        return
      }
    }

    const transformed = transformOrder(order as unknown as Record<string, unknown>)
    success(res, transformed, '获取成功')
  } catch {
    error(res, '获取订单详情失败', 500)
  }
})

router.get('/order-no/:orderNo', authMiddleware, (req: AuthRequest, res: Response): void => {
  try {
    const orderNo = req.params.orderNo
    const order = getOrderByNo(orderNo)

    if (!order) {
      error(res, '订单不存在', 404)
      return
    }

    if (order.user_id !== req.user!.id && req.user!.role !== 'admin') {
      error(res, '无权查看他人订单', 403)
      return
    }

    const transformed = transformOrder(order as unknown as Record<string, unknown>)
    success(res, transformed, '获取成功')
  } catch {
    error(res, '获取订单详情失败', 500)
  }
})

router.post('/:id/confirm', authMiddleware, (req: AuthRequest, res: Response): void => {
  try {
    const id = Number(req.params.id)
    confirmOrderById(id, req.user!.id)
    success(res, null, '订单已确认')
  } catch (err) {
    if (err instanceof OrderServiceError) {
      error(res, err.message, err.statusCode)
    } else {
      error(res, '确认订单失败', 500)
    }
  }
})

router.post('/:id/reject', authMiddleware, (req: AuthRequest, res: Response): void => {
  try {
    const id = Number(req.params.id)
    rejectOrderById(id, req.user!.id)
    success(res, null, '订单已拒绝')
  } catch (err) {
    if (err instanceof OrderServiceError) {
      error(res, err.message, err.statusCode)
    } else {
      error(res, '拒绝订单失败', 500)
    }
  }
})

router.post('/:id/pickup', authMiddleware, (req: AuthRequest, res: Response): void => {
  try {
    const id = Number(req.params.id)
    const photos = req.body.photos || []
    pickupOrderById(id, req.user!.id, photos)
    success(res, null, '取件确认成功')
  } catch (err) {
    if (err instanceof OrderServiceError) {
      error(res, err.message, err.statusCode)
    } else {
      error(res, '确认取件失败', 500)
    }
  }
})

router.post('/:id/return', authMiddleware, (req: AuthRequest, res: Response): void => {
  try {
    const id = Number(req.params.id)
    const photos = req.body.photos || []
    const toolCondition = req.body.condition || 'good'
    const refundAmount = req.body.refundAmount
    const damageDescription = req.body.damageDescription
    returnOrderById(id, req.user!.id, photos, toolCondition, refundAmount, damageDescription)
    success(res, null, '归还确认成功')
  } catch (err) {
    if (err instanceof OrderServiceError) {
      error(res, err.message, err.statusCode)
    } else {
      error(res, '确认归还失败', 500)
    }
  }
})

router.post('/:id/complete', authMiddleware, adminMiddleware, (req: AuthRequest, res: Response): void => {
  try {
    const id = Number(req.params.id)
    completeOrderById(id)
    success(res, null, '订单已完成')
  } catch (err) {
    if (err instanceof OrderServiceError) {
      error(res, err.message, err.statusCode)
    } else {
      error(res, '完成订单失败', 500)
    }
  }
})

router.post('/:id/cancel', authMiddleware, (req: AuthRequest, res: Response): void => {
  try {
    const id = Number(req.params.id)
    cancelOrderById(id, req.user!.id)
    success(res, null, '订单已取消')
  } catch (err) {
    if (err instanceof OrderServiceError) {
      error(res, err.message, err.statusCode)
    } else {
      error(res, '取消订单失败', 500)
    }
  }
})

export default router
