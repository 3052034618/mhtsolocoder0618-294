import { db } from '@/api/db/index.js'
import type { Review, CreateReviewRequest } from '@/shared/types.js'

export interface ReviewCreateData extends CreateReviewRequest {
  user_id: number
  tool_id: number
}

export function findReviewById(id: number): Review | undefined {
  const row = db.prepare('SELECT * FROM reviews WHERE id = ?').get(id)
  return row as Review | undefined
}

export function findReviewByOrderId(orderId: number): Review | undefined {
  const row = db.prepare('SELECT * FROM reviews WHERE order_id = ?').get(orderId)
  return row as Review | undefined
}

export function createReview(data: ReviewCreateData): Review {
  const imagesStr = data.images ? JSON.stringify(data.images) : null
  const stmt = db.prepare(`
    INSERT INTO reviews (order_id, user_id, tool_id, rating, content, images)
    VALUES (?, ?, ?, ?, ?, ?)
  `)
  const result = stmt.run(
    data.order_id,
    data.user_id,
    data.tool_id,
    data.rating,
    data.content,
    imagesStr,
  )
  const reviewId = result.lastInsertRowid as number
  return findReviewById(reviewId)!
}

export function getToolReviews(toolId: number, page: number, pageSize: number): {
  items: Review[]
  total: number
} {
  const offset = (page - 1) * pageSize
  const items = db.prepare(`
    SELECT * FROM reviews
    WHERE tool_id = ?
    ORDER BY created_at DESC
    LIMIT ? OFFSET ?
  `).all(toolId, pageSize, offset) as Review[]

  const totalRow = db.prepare(`
    SELECT COUNT(*) as count FROM reviews
    WHERE tool_id = ?
  `).get(toolId) as { count: number }

  return { items, total: totalRow.count }
}

export function getUserReviews(userId: number, page: number, pageSize: number): {
  items: Review[]
  total: number
} {
  const offset = (page - 1) * pageSize
  const items = db.prepare(`
    SELECT * FROM reviews
    WHERE user_id = ?
    ORDER BY created_at DESC
    LIMIT ? OFFSET ?
  `).all(userId, pageSize, offset) as Review[]

  const totalRow = db.prepare(`
    SELECT COUNT(*) as count FROM reviews
    WHERE user_id = ?
  `).get(userId) as { count: number }

  return { items, total: totalRow.count }
}

export function getToolAverageRating(toolId: number): number {
  const row = db.prepare(`
    SELECT COALESCE(AVG(rating), 0) as avg_rating
    FROM reviews
    WHERE tool_id = ?
  `).get(toolId) as { avg_rating: number }
  return row.avg_rating
}

export function getToolReviewCount(toolId: number): number {
  const row = db.prepare(`
    SELECT COUNT(*) as count
    FROM reviews
    WHERE tool_id = ?
  `).get(toolId) as { count: number }
  return row.count
}

export function listAllReviews(page: number, pageSize: number): {
  items: Review[]
  total: number
} {
  const offset = (page - 1) * pageSize
  const items = db.prepare(`
    SELECT * FROM reviews
    ORDER BY created_at DESC
    LIMIT ? OFFSET ?
  `).all(pageSize, offset) as Review[]

  const totalRow = db.prepare('SELECT COUNT(*) as count FROM reviews').get() as { count: number }
  return { items, total: totalRow.count }
}

export function countReviews(): number {
  const row = db.prepare('SELECT COUNT(*) as count FROM reviews').get() as { count: number }
  return row.count
}

export function deleteReview(id: number): void {
  db.prepare('DELETE FROM reviews WHERE id = ?').run(id)
}
