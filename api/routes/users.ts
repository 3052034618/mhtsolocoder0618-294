import { Router, type Request, type Response } from 'express'
import { getUserById, updateProfile, UserServiceError, getUserCreditRecords } from '@/api/services/userService.js'
import { authMiddleware, type AuthRequest } from '@/api/middleware/auth.js'
import { success, error } from '@/api/utils/response.js'
import { snakeToCamel, camelToSnake } from '@/api/utils/transform.js'

const router = Router()

function transformUser(user: Record<string, unknown>): Record<string, unknown> {
  const transformed = snakeToCamel(user) as Record<string, unknown>
  delete transformed.passwordHash
  if (transformed.creditScore !== undefined) {
    transformed.balance = 0
  }
  return transformed
}

router.get('/:id', (req: Request, res: Response): void => {
  try {
    const id = Number(req.params.id)
    const user = getUserById(id)
    if (!user) {
      error(res, '用户不存在', 404)
      return
    }
    const transformed = transformUser(user as unknown as Record<string, unknown>)
    success(res, transformed, '获取成功')
  } catch {
    error(res, '获取用户信息失败', 500)
  }
})

router.put('/profile', authMiddleware, (req: AuthRequest, res: Response): void => {
  try {
    const body = camelToSnake(req.body) as Record<string, unknown>
    updateProfile(req.user!.id, {
      username: body.username as string | undefined,
      phone: body.phone as string | undefined,
      avatar: body.avatar as string | undefined,
    })

    const user = getUserById(req.user!.id)
    if (!user) {
      error(res, '用户不存在', 404)
      return
    }
    const transformed = transformUser(user as unknown as Record<string, unknown>)
    success(res, transformed, '更新成功')
  } catch (err) {
    if (err instanceof UserServiceError) {
      error(res, err.message, err.statusCode)
    } else {
      error(res, '更新资料失败', 500)
    }
  }
})

router.get('/credit-records', authMiddleware, (req: AuthRequest, res: Response): void => {
  try {
    const page = req.query.page ? Number(req.query.page) : 1
    const pageSize = req.query.page_size ? Number(req.query.page_size) : 10
    const result = getUserCreditRecords(req.user!.id, page, pageSize)
    success(res, snakeToCamel(result), '获取成功')
  } catch {
    error(res, '获取信用记录失败', 500)
  }
})

export default router
