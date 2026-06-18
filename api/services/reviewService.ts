import {
  findReviewById,
  findReviewByOrderId,
  createReview,
  getToolReviews,
  getUserReviews,
  listAllReviews,
  countReviews,
  deleteReview,
} from '@/api/repositories/reviewRepository.js'
import { findOrderById } from '@/api/repositories/orderRepository.js'
import type { Review, PaginatedResponse, CreateReviewRequest } from '@/shared/types.js'

export class ReviewServiceError extends Error {
  statusCode: number

  constructor(message: string, statusCode: number = 400) {
    super(message)
    this.statusCode = statusCode
  }
}

export function getReviewById(id: number): Review | undefined {
  return findReviewById(id)
}

export function getReviewByOrderId(orderId: number): Review | undefined {
  return findReviewByOrderId(orderId)
}

export function addReview(userId: number, data: CreateReviewRequest): Review {
  const order = findOrderById(data.order_id)
  if (!order) {
    throw new ReviewServiceError('订单不存在', 404)
  }

  if (order.user_id !== userId) {
    throw new ReviewServiceError('无权对他人订单进行评价', 403)
  }

  if (order.status !== 'completed') {
    throw new ReviewServiceError('只有已完成的订单才能评价')
  }

  const existingReview = findReviewByOrderId(data.order_id)
  if (existingReview) {
    throw new ReviewServiceError('该订单已评价过')
  }

  if (data.rating < 1 || data.rating > 5) {
    throw new ReviewServiceError('评分必须在1-5之间')
  }

  if (!data.content || data.content.trim().length === 0) {
    throw new ReviewServiceError('评价内容不能为空')
  }

  return createReview({
    ...data,
    user_id: userId,
    tool_id: order.tool_id,
  })
}

export function getReviewsByTool(
  toolId: number,
  page: number = 1,
  pageSize: number = 10,
): PaginatedResponse<Review> {
  const { items, total } = getToolReviews(toolId, page, pageSize)
  const totalPages = Math.ceil(total / pageSize)

  return {
    items,
    total,
    page,
    page_size: pageSize,
    total_pages: totalPages,
  }
}

export function getReviewsByUser(
  userId: number,
  page: number = 1,
  pageSize: number = 10,
): PaginatedResponse<Review> {
  const { items, total } = getUserReviews(userId, page, pageSize)
  const totalPages = Math.ceil(total / pageSize)

  return {
    items,
    total,
    page,
    page_size: pageSize,
    total_pages: totalPages,
  }
}

export function getAllReviews(page: number = 1, pageSize: number = 10): PaginatedResponse<Review> {
  const { items, total } = listAllReviews(page, pageSize)
  const totalPages = Math.ceil(total / pageSize)

  return {
    items,
    total,
    page,
    page_size: pageSize,
    total_pages: totalPages,
  }
}

export function removeReview(id: number): void {
  const review = findReviewById(id)
  if (!review) {
    throw new ReviewServiceError('评价不存在', 404)
  }
  deleteReview(id)
}

export function getReviewStats(): { total: number } {
  return { total: countReviews() }
}
