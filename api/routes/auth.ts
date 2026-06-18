import { Router, type Request, type Response } from 'express'
import { register, login, getCurrentUser, AuthError } from '@/api/services/authService.js'
import { authMiddleware, type AuthRequest } from '@/api/middleware/auth.js'
import type { LoginRequest, RegisterRequest } from '@/shared/types.js'
import { success, error } from '@/api/utils/response.js'
import { snakeToCamel } from '@/api/utils/transform.js'

const router = Router()

router.post('/register', async (req: Request, res: Response): Promise<void> => {
  try {
    const data = req.body as RegisterRequest
    const result = await register(data)
    const transformedData = snakeToCamel({
      token: result.token,
      user: result.user,
    })
    success(res, transformedData, '注册成功')
  } catch (err) {
    if (err instanceof AuthError) {
      error(res, err.message, err.statusCode)
    } else {
      error(res, '注册失败，请稍后重试', 500)
    }
  }
})

router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const data = req.body as LoginRequest
    const result = await login(data)
    const transformedData = snakeToCamel({
      token: result.token,
      user: result.user,
    })
    success(res, transformedData, '登录成功')
  } catch (err) {
    if (err instanceof AuthError) {
      error(res, err.message, err.statusCode)
    } else {
      error(res, '登录失败，请稍后重试', 500)
    }
  }
})

router.get('/me', authMiddleware, (req: AuthRequest, res: Response): void => {
  try {
    if (!req.user) {
      error(res, '未登录', 401)
      return
    }
    const user = getCurrentUser(req.user.id)
    if (!user) {
      error(res, '用户不存在', 404)
      return
    }
    success(res, snakeToCamel(user), '获取成功')
  } catch {
    error(res, '获取用户信息失败', 500)
  }
})

router.post('/logout', authMiddleware, (_req: AuthRequest, res: Response): void => {
  success(res, null, '登出成功')
})

export default router
