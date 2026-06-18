import { Router, type Response } from 'express'
import { getDashboardStats, getCategoryAnalysis, getSystemStats, getAllAdminTools, auditTool, removeTool } from '@/api/services/adminService.js'
import { getAllUsers, getUserById, removeUser, UserServiceError, adjustUserCredit } from '@/api/services/userService.js'
import { getAllOrders } from '@/api/services/orderService.js'
import { getAllReviews } from '@/api/services/reviewService.js'
import { authMiddleware, adminMiddleware, type AuthRequest } from '@/api/middleware/auth.js'
import type { OrderStatus } from '@/shared/types.js'
import { success, error } from '@/api/utils/response.js'
import { snakeToCamel } from '@/api/utils/transform.js'

const router = Router()

router.get('/stats', authMiddleware, adminMiddleware, (_req: AuthRequest, res: Response): void => {
  try {
    const stats = getDashboardStats()
    success(res, snakeToCamel(stats), '获取成功')
  } catch {
    error(res, '获取统计数据失败', 500)
  }
})

router.get('/category-stats', authMiddleware, adminMiddleware, (_req: AuthRequest, res: Response): void => {
  try {
    const analysis = getCategoryAnalysis()
    success(res, snakeToCamel(analysis), '获取成功')
  } catch {
    error(res, '获取品类分析失败', 500)
  }
})

router.get('/dashboard', authMiddleware, adminMiddleware, (_req: AuthRequest, res: Response): void => {
  try {
    const stats = getSystemStats()
    success(res, snakeToCamel(stats), '获取成功')
  } catch {
    error(res, '获取系统统计失败', 500)
  }
})

router.get('/users', authMiddleware, adminMiddleware, (req: AuthRequest, res: Response): void => {
  try {
    const page = req.query.page ? Number(req.query.page) : 1
    const pageSize = req.query.page_size ? Number(req.query.page_size) : 10

    const result = getAllUsers(page, pageSize)
    const transformed = snakeToCamel(result)
    if (transformed && typeof transformed === 'object' && 'items' in transformed) {
      transformed.items = (transformed.items as Record<string, unknown>[]).map((item) => {
        const user = { ...item }
        delete user.passwordHash
        return user
      })
    }
    success(res, transformed, '获取成功')
  } catch {
    error(res, '获取用户列表失败', 500)
  }
})

router.get('/users/:id', authMiddleware, adminMiddleware, (req: AuthRequest, res: Response): void => {
  try {
    const id = Number(req.params.id)
    const user = getUserById(id)
    if (!user) {
      error(res, '用户不存在', 404)
      return
    }
    const transformed = snakeToCamel(user as Record<string, unknown>)
    delete (transformed as Record<string, unknown>).passwordHash
    success(res, transformed, '获取成功')
  } catch (err) {
    if (err instanceof UserServiceError) {
      error(res, err.message, err.statusCode)
    } else {
      error(res, '获取用户详情失败', 500)
    }
  }
})

router.post('/users/:id/credit', authMiddleware, adminMiddleware, (req: AuthRequest, res: Response): void => {
  try {
    const id = Number(req.params.id)
    const amount = req.body.amount as number
    const reason = req.body.reason as string

    if (amount === undefined || amount === null) {
      error(res, '请提供调整分数', 400)
      return
    }
    if (!reason) {
      error(res, '请提供调整原因', 400)
      return
    }

    adjustUserCredit(id, amount, reason, req.user!.id)
    success(res, null, '信用分调整成功')
  } catch (err) {
    if (err instanceof UserServiceError) {
      error(res, err.message, err.statusCode)
    } else {
      error(res, '调整信用分失败', 500)
    }
  }
})

router.delete('/users/:id', authMiddleware, adminMiddleware, (req: AuthRequest, res: Response): void => {
  try {
    const id = Number(req.params.id)
    removeUser(id)
    success(res, null, '删除成功')
  } catch (err) {
    if (err instanceof UserServiceError) {
      error(res, err.message, err.statusCode)
    } else {
      error(res, '删除用户失败', 500)
    }
  }
})

router.get('/tools', authMiddleware, adminMiddleware, (req: AuthRequest, res: Response): void => {
  try {
    const page = req.query.page ? Number(req.query.page) : 1
    const pageSize = req.query.page_size ? Number(req.query.page_size) : 10
    const status = req.query.status as string | undefined
    const category = req.query.category as string | undefined

    const result = getAllAdminTools(page, pageSize, status, category)
    success(res, snakeToCamel(result), '获取成功')
  } catch {
    error(res, '获取工具列表失败', 500)
  }
})

router.post('/tools/:id/audit', authMiddleware, adminMiddleware, (req: AuthRequest, res: Response): void => {
  try {
    const id = Number(req.params.id)
    const status = req.body.status as 'available' | 'maintenance'
    auditTool(id, status || 'available')
    success(res, null, '审核成功')
  } catch {
    error(res, '审核工具失败', 500)
  }
})

router.post('/tools/:id/remove', authMiddleware, adminMiddleware, (req: AuthRequest, res: Response): void => {
  try {
    const id = Number(req.params.id)
    removeTool(id)
    success(res, null, '下架成功')
  } catch {
    error(res, '下架工具失败', 500)
  }
})

router.get('/orders', authMiddleware, adminMiddleware, (req: AuthRequest, res: Response): void => {
  try {
    const page = req.query.page ? Number(req.query.page) : 1
    const pageSize = req.query.page_size ? Number(req.query.page_size) : 10
    const status = req.query.status as OrderStatus | undefined

    const result = getAllOrders(page, pageSize, status)
    success(res, snakeToCamel(result), '获取成功')
  } catch {
    error(res, '获取订单列表失败', 500)
  }
})

router.get('/reviews', authMiddleware, adminMiddleware, (req: AuthRequest, res: Response): void => {
  try {
    const page = req.query.page ? Number(req.query.page) : 1
    const pageSize = req.query.page_size ? Number(req.query.page_size) : 10

    const result = getAllReviews(page, pageSize)
    success(res, snakeToCamel(result), '获取成功')
  } catch {
    error(res, '获取评价列表失败', 500)
  }
})

export default router
