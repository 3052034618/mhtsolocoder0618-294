import { Router, type Request, type Response } from 'express'
import {
  addReview,
  getReviewsByTool,
  getReviewsByUser,
  getReviewById,
  removeReview,
  ReviewServiceError,
  getReviewByOrderId,
} from '@/api/services/reviewService.js'
import { findUserById } from '@/api/repositories/userRepository.js'
import { authMiddleware, adminMiddleware, type AuthRequest } from '@/api/middleware/auth.js'
import type { CreateReviewRequest } from '@/shared/types.js'
import { success, error } from '@/api/utils/response.js'
import { snakeToCamel, camelToSnake } from '@/api/utils/transform.js'

const router = Router()

function transformReview(review: Record<string, unknown>): Record<string, unknown> {
  const transformed = snakeToCamel(review) as Record<string, unknown>
  if (transformed.images && typeof transformed.images === 'string') {
    try {
      transformed.images = JSON.parse(transformed.images as string)
    } catch {
      transformed.images = []
    }
  }
  if (transformed.userId !== undefined) {
    const user = findUserById(transformed.userId as number)
    if (user) {
      const userTransformed = snakeToCamel(user) as Record<string, unknown>
      delete userTransformed.passwordHash
      transformed.user = userTransformed
    }
  }
  return transformed
}

function transformPaginatedReviews(result: { items: Record<string, unknown>[]; total: number; page: number; pageSize: number; totalPages: number }): Record<string, unknown> {
  return {
    items: result.items.map((item) => transformReview(item)),
    total: result.total,
    page: result.page,
    pageSize: result.pageSize,
    totalPages: result.totalPages,
  }
}

router.post('/', authMiddleware, (req: AuthRequest, res: Response): void => {
  try {
    const body = camelToSnake(req.body) as Record<string, unknown>
    const data = {
      ...body,
      order_id: body.orderId || body.order_id,
      rating: body.rating,
      content: body.content,
      images: body.images ? (Array.isArray(body.images) ? JSON.stringify(body.images) : body.images) : undefined,
    } as unknown as CreateReviewRequest
    const review = addReview(req.user!.id, data)
    const transformed = transformReview(review as unknown as Record<string, unknown>)
    success(res, transformed, '创建成功')
  } catch (err) {
    if (err instanceof ReviewServiceError) {
      error(res, err.message, err.statusCode)
    } else {
      error(res, '创建评价失败', 500)
    }
  }
})

router.get('/:id', (req: Request, res: Response): void => {
  try {
    const id = Number(req.params.id)
    const review = getReviewById(id)
    if (!review) {
      error(res, '评价不存在', 404)
      return
    }
    const transformed = transformReview(review as unknown as Record<string, unknown>)
    success(res, transformed, '获取成功')
  } catch {
    error(res, '获取评价详情失败', 500)
  }
})

router.get('/tool/:toolId', (req: Request, res: Response): void => {
  try {
    const toolId = Number(req.params.toolId)
    const page = req.query.page ? Number(req.query.page) : 1
    const pageSize = req.query.page_size ? Number(req.query.page_size) : 10

    const result = getReviewsByTool(toolId, page, pageSize)
    const transformed = transformPaginatedReviews(snakeToCamel(result) as { items: Record<string, unknown>[]; total: number; page: number; pageSize: number; totalPages: number })
    success(res, transformed, '获取成功')
  } catch {
    error(res, '获取评价列表失败', 500)
  }
})

router.get('/user/:userId', (req: Request, res: Response): void => {
  try {
    const userId = Number(req.params.userId)
    const page = req.query.page ? Number(req.query.page) : 1
    const pageSize = req.query.page_size ? Number(req.query.page_size) : 10

    const result = getReviewsByUser(userId, page, pageSize)
    const transformed = transformPaginatedReviews(snakeToCamel(result) as { items: Record<string, unknown>[]; total: number; page: number; pageSize: number; totalPages: number })
    success(res, transformed, '获取成功')
  } catch {
    error(res, '获取评价列表失败', 500)
  }
})

router.get('/order/:orderId', authMiddleware, (req: AuthRequest, res: Response): void => {
  try {
    const orderId = Number(req.params.orderId)
    const review = getReviewByOrderId(orderId)
    if (!review) {
      error(res, '评价不存在', 404)
      return
    }
    const transformed = transformReview(review as unknown as Record<string, unknown>)
    success(res, transformed, '获取成功')
  } catch {
    error(res, '获取评价失败', 500)
  }
})

router.delete('/:id', authMiddleware, adminMiddleware, (req: AuthRequest, res: Response): void => {
  try {
    const id = Number(req.params.id)
    removeReview(id)
    success(res, null, '删除成功')
  } catch (err) {
    if (err instanceof ReviewServiceError) {
      error(res, err.message, err.statusCode)
    } else {
      error(res, '删除评价失败', 500)
    }
  }
})

export default router
