import {
  findToolById,
  createTool,
  updateTool,
  deleteTool,
  queryTools,
  getToolAvailableSlots,
  checkToolAvailability,
  setToolAvailableSlots,
  getCategoryStats,
  countTools,
} from '@/api/repositories/toolRepository.js'
import { getToolAverageRating, getToolReviewCount } from '@/api/repositories/reviewRepository.js'
import type { Tool, ToolQueryParams, PaginatedResponse, ToolCategory, TimeSlot } from '@/shared/types.js'

export class ToolServiceError extends Error {
  statusCode: number

  constructor(message: string, statusCode: number = 400) {
    super(message)
    this.statusCode = statusCode
  }
}

export interface ToolWithRating extends Tool {
  average_rating: number
  review_count: number
}

export function getToolById(id: number): ToolWithRating | undefined {
  const tool = findToolById(id)
  if (!tool) return undefined

  const avgRating = getToolAverageRating(id)
  const reviewCount = getToolReviewCount(id)

  return {
    ...tool,
    average_rating: Math.round(avgRating * 10) / 10,
    review_count: reviewCount,
  }
}

export function getTools(params: ToolQueryParams): PaginatedResponse<ToolWithRating> {
  const page = params.page || 1
  const pageSize = params.page_size || 10

  const { items, total } = queryTools(params)
  const totalPages = Math.ceil(total / pageSize)

  const itemsWithRating = items.map((tool) => {
    const avgRating = getToolAverageRating(tool.id)
    const reviewCount = getToolReviewCount(tool.id)
    return {
      ...tool,
      average_rating: Math.round(avgRating * 10) / 10,
      review_count: reviewCount,
    }
  })

  return {
    items: itemsWithRating,
    total,
    page,
    page_size: pageSize,
    total_pages: totalPages,
  }
}

export function addTool(data: {
  name: string
  category: ToolCategory
  description: string
  price_per_day: number
  deposit: number
  image_url?: string
  owner_id: number
  location?: string
}): Tool {
  if (!data.name || !data.category || !data.description || data.price_per_day === undefined || data.deposit === undefined) {
    throw new ToolServiceError('请填写完整的工具信息')
  }

  if (data.price_per_day <= 0) {
    throw new ToolServiceError('日租金必须大于0')
  }

  if (data.deposit < 0) {
    throw new ToolServiceError('押金不能为负数')
  }

  return createTool(data)
}

export function modifyTool(id: number, data: Partial<{
  name: string
  category: ToolCategory
  description: string
  price_per_day: number
  deposit: number
  image_url: string
  location: string
  status: string
}>): void {
  const tool = findToolById(id)
  if (!tool) {
    throw new ToolServiceError('工具不存在', 404)
  }

  updateTool(id, data)
}

export function removeTool(id: number): void {
  const tool = findToolById(id)
  if (!tool) {
    throw new ToolServiceError('工具不存在', 404)
  }
  deleteTool(id)
}

export function getAvailableSlots(toolId: number, startDate: string, endDate: string): TimeSlot[] {
  const tool = findToolById(toolId)
  if (!tool) {
    throw new ToolServiceError('工具不存在', 404)
  }

  return getToolAvailableSlots(toolId, startDate, endDate)
}

export function checkAvailability(toolId: number, startDate: string, endDate: string): boolean {
  const tool = findToolById(toolId)
  if (!tool) {
    throw new ToolServiceError('工具不存在', 404)
  }

  return checkToolAvailability(toolId, startDate, endDate)
}

export function setAvailableSlots(toolId: number, dates: string[]): void {
  const tool = findToolById(toolId)
  if (!tool) {
    throw new ToolServiceError('工具不存在', 404)
  }

  setToolAvailableSlots(toolId, dates)
}

export function getCategories(): ToolCategory[] {
  return ['电动工具', '手动工具', '户外装备', '数码设备', '清洁设备', '厨房用具']
}

export function getToolCategoryStats(): { category: ToolCategory; tool_count: number }[] {
  return getCategoryStats()
}

export function getToolStats(): { total: number } {
  return { total: countTools() }
}
