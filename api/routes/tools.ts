import { Router, type Request, type Response } from 'express'
import {
  getTools,
  getToolById,
  getAvailableSlots,
  checkAvailability,
  getCategories,
  addTool,
  modifyTool,
  removeTool,
  setAvailableSlots,
  ToolServiceError,
} from '@/api/services/toolService.js'
import { authMiddleware, adminMiddleware, type AuthRequest } from '@/api/middleware/auth.js'
import type { ToolQueryParams, ToolCategory } from '@/shared/types.js'
import { success, error } from '@/api/utils/response.js'
import { snakeToCamel, camelToSnake } from '@/api/utils/transform.js'

const router = Router()

function transformTool(tool: Record<string, unknown>): Record<string, unknown> {
  const transformed = snakeToCamel(tool) as Record<string, unknown>
  if (transformed.averageRating !== undefined) {
    transformed.rating = transformed.averageRating
    delete transformed.averageRating
  }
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

function transformPaginatedTools(result: { items: Record<string, unknown>[]; total: number; page: number; pageSize: number; totalPages: number }): Record<string, unknown> {
  return {
    items: result.items.map((item) => transformTool(item)),
    total: result.total,
    page: result.page,
    pageSize: result.pageSize,
    totalPages: result.totalPages,
  }
}

router.get('/', (req: Request, res: Response): void => {
  try {
    const params: ToolQueryParams = {
      category: req.query.category as ToolCategory | undefined,
      keyword: req.query.keyword as string | undefined,
      min_price: req.query.min_price ? Number(req.query.min_price) : undefined,
      max_price: req.query.max_price ? Number(req.query.max_price) : undefined,
      page: req.query.page ? Number(req.query.page) : 1,
      page_size: req.query.page_size ? Number(req.query.page_size) : 10,
      sort_by: req.query.sort_by as 'price' | 'rating' | 'created_at' | undefined,
      sort_order: req.query.sort_order as 'asc' | 'desc' | undefined,
    }
    const result = getTools(params)
    const transformed = transformPaginatedTools(snakeToCamel(result) as { items: Record<string, unknown>[]; total: number; page: number; pageSize: number; totalPages: number })
    success(res, transformed, '获取成功')
  } catch {
    error(res, '获取工具列表失败', 500)
  }
})

router.get('/categories', (_req: Request, res: Response): void => {
  try {
    const categories = getCategories()
    const transformed = categories.map((name, index) => ({
      id: index + 1,
      name,
      icon: '',
      count: 0,
    }))
    success(res, transformed, '获取成功')
  } catch {
    error(res, '获取分类列表失败', 500)
  }
})

router.get('/:id', (req: Request, res: Response): void => {
  try {
    const id = Number(req.params.id)
    const tool = getToolById(id)
    if (!tool) {
      error(res, '工具不存在', 404)
      return
    }
    const transformed = transformTool(tool as unknown as Record<string, unknown>)
    success(res, transformed, '获取成功')
  } catch {
    error(res, '获取工具详情失败', 500)
  }
})

router.get('/:id/slots', (req: Request, res: Response): void => {
  try {
    const id = Number(req.params.id)
    const startDate = req.query.start_date as string
    const endDate = req.query.end_date as string

    if (!startDate || !endDate) {
      error(res, '请提供开始日期和结束日期', 400)
      return
    }

    const slots = getAvailableSlots(id, startDate, endDate)
    success(res, snakeToCamel(slots), '获取成功')
  } catch (err) {
    if (err instanceof ToolServiceError) {
      error(res, err.message, err.statusCode)
    } else {
      error(res, '获取可用时间段失败', 500)
    }
  }
})

router.get('/:id/check-availability', (req: Request, res: Response): void => {
  try {
    const id = Number(req.params.id)
    const startDate = req.query.start_date as string
    const endDate = req.query.end_date as string

    if (!startDate || !endDate) {
      error(res, '请提供开始日期和结束日期', 400)
      return
    }

    const available = checkAvailability(id, startDate, endDate)
    success(res, { available }, '获取成功')
  } catch (err) {
    if (err instanceof ToolServiceError) {
      error(res, err.message, err.statusCode)
    } else {
      error(res, '检查可用性失败', 500)
    }
  }
})

router.post('/', authMiddleware, adminMiddleware, (req: AuthRequest, res: Response): void => {
  try {
    const body = camelToSnake(req.body) as Record<string, unknown>
    const tool = addTool({
      ...body,
      owner_id: req.user!.id,
    } as Parameters<typeof addTool>[0])
    const transformed = transformTool(tool as unknown as Record<string, unknown>)
    success(res, transformed, '创建成功')
  } catch (err) {
    if (err instanceof ToolServiceError) {
      error(res, err.message, err.statusCode)
    } else {
      error(res, '创建工具失败', 500)
    }
  }
})

router.put('/:id', authMiddleware, adminMiddleware, (req: AuthRequest, res: Response): void => {
  try {
    const id = Number(req.params.id)
    const body = camelToSnake(req.body) as Record<string, unknown>
    modifyTool(id, body as Parameters<typeof modifyTool>[1])
    success(res, null, '更新成功')
  } catch (err) {
    if (err instanceof ToolServiceError) {
      error(res, err.message, err.statusCode)
    } else {
      error(res, '更新工具失败', 500)
    }
  }
})

router.delete('/:id', authMiddleware, adminMiddleware, (req: AuthRequest, res: Response): void => {
  try {
    const id = Number(req.params.id)
    removeTool(id)
    success(res, null, '删除成功')
  } catch (err) {
    if (err instanceof ToolServiceError) {
      error(res, err.message, err.statusCode)
    } else {
      error(res, '删除工具失败', 500)
    }
  }
})

router.post('/:id/slots', authMiddleware, adminMiddleware, (req: AuthRequest, res: Response): void => {
  try {
    const id = Number(req.params.id)
    const { dates } = req.body as { dates: string[] }
    setAvailableSlots(id, dates)
    success(res, null, '设置成功')
  } catch (err) {
    if (err instanceof ToolServiceError) {
      error(res, err.message, err.statusCode)
    } else {
      error(res, '设置可用时间段失败', 500)
    }
  }
})

export default router
