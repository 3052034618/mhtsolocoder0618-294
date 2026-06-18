import { db } from '@/api/db/index.js'
import type { Order, OrderStatus, CreateOrderRequest } from '@/shared/types.js'

export interface OrderCreateData extends CreateOrderRequest {
  order_no: string
  user_id: number
  total_days: number
  total_price: number
  deposit: number
}

export function findOrderById(id: number): Order | undefined {
  const row = db.prepare('SELECT * FROM orders WHERE id = ?').get(id)
  return row as Order | undefined
}

export function findOrderByOrderNo(orderNo: string): Order | undefined {
  const row = db.prepare('SELECT * FROM orders WHERE order_no = ?').get(orderNo)
  return row as Order | undefined
}

export function createOrder(data: OrderCreateData): Order {
  const stmt = db.prepare(`
    INSERT INTO orders (order_no, user_id, tool_id, start_date, end_date, total_days, total_price, deposit, pickup_method, address, remark)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)
  const result = stmt.run(
    data.order_no,
    data.user_id,
    data.tool_id,
    data.start_date,
    data.end_date,
    data.total_days,
    data.total_price,
    data.deposit,
    data.pickup_method,
    data.address || null,
    data.remark || null,
  )
  const orderId = result.lastInsertRowid as number
  return findOrderById(orderId)!
}

export function updateOrderStatus(id: number, status: OrderStatus): void {
  db.prepare('UPDATE orders SET status = ?, updated_at = datetime(\'now\') WHERE id = ?').run(status, id)
}

export function updateOrderPickupPhotos(id: number, photosJson: string): void {
  db.prepare('UPDATE orders SET pickup_photos_json = ?, updated_at = datetime(\'now\') WHERE id = ?').run(photosJson, id)
}

export function updateOrderReturnPhotos(id: number, photosJson: string): void {
  db.prepare('UPDATE orders SET return_photos_json = ?, updated_at = datetime(\'now\') WHERE id = ?').run(photosJson, id)
}

export function updateOrderDeposit(id: number, refunded: boolean, refundAmount: number, damageDescription?: string): void {
  const stmt = db.prepare(`
    UPDATE orders 
    SET deposit_refunded = ?, deposit_refund_amount = ?, damage_description = ?, updated_at = datetime('now') 
    WHERE id = ?
  `)
  stmt.run(refunded ? 1 : 0, refundAmount, damageDescription || null, id)
}

export function pickOrder(id: number, photosJson: string): void {
  const stmt = db.prepare(`
    UPDATE orders 
    SET status = 'picked', pickup_photos_json = ?, updated_at = datetime('now') 
    WHERE id = ?
  `)
  stmt.run(photosJson, id)
}

export function returnOrder(id: number, photosJson: string, refundAmount: number, damageDescription?: string): void {
  const stmt = db.prepare(`
    UPDATE orders 
    SET status = 'returned', return_photos_json = ?, deposit_refunded = 1, deposit_refund_amount = ?, damage_description = ?, updated_at = datetime('now') 
    WHERE id = ?
  `)
  stmt.run(photosJson, refundAmount, damageDescription || null, id)
}

export function listUserOrders(userId: number, page: number, pageSize: number, status?: OrderStatus): {
  items: Order[]
  total: number
} {
  const offset = (page - 1) * pageSize
  let where = 'WHERE user_id = ?'
  const params: unknown[] = [userId]

  if (status) {
    where += ' AND status = ?'
    params.push(status)
  }

  const items = db.prepare(`
    SELECT * FROM orders
    ${where}
    ORDER BY created_at DESC
    LIMIT ? OFFSET ?
  `).all(...params, pageSize, offset) as Order[]

  const totalRow = db.prepare(`
    SELECT COUNT(*) as count FROM orders
    ${where}
  `).get(...params) as { count: number }

  return { items, total: totalRow.count }
}

export function listAllOrders(page: number, pageSize: number, status?: OrderStatus): {
  items: Order[]
  total: number
} {
  const offset = (page - 1) * pageSize
  let where = ''
  const params: unknown[] = []

  if (status) {
    where = 'WHERE status = ?'
    params.push(status)
  }

  const items = db.prepare(`
    SELECT * FROM orders
    ${where}
    ORDER BY created_at DESC
    LIMIT ? OFFSET ?
  `).all(...params, pageSize, offset) as Order[]

  const totalRow = db.prepare(`
    SELECT COUNT(*) as count FROM orders
    ${where}
  `).get(...params) as { count: number }

  return { items, total: totalRow.count }
}

export function countOrders(status?: OrderStatus): number {
  let where = ''
  const params: unknown[] = []

  if (status) {
    where = 'WHERE status = ?'
    params.push(status)
  }

  const row = db.prepare(`SELECT COUNT(*) as count FROM orders ${where}`).get(...params) as { count: number }
  return row.count
}

export function getTotalRevenue(): number {
  const row = db.prepare(`
    SELECT COALESCE(SUM(total_price), 0) as total
    FROM orders
    WHERE status = 'completed'
  `).get() as { total: number }
  return row.total
}

export function getOrdersByToolId(toolId: number): Order[] {
  const rows = db.prepare('SELECT * FROM orders WHERE tool_id = ? ORDER BY created_at DESC').all(toolId) as Order[]
  return rows
}

export function cancelOrder(id: number): void {
  updateOrderStatus(id, 'cancelled')
}

export function confirmOrder(id: number): void {
  updateOrderStatus(id, 'confirmed')
}

export function completeOrder(id: number): void {
  updateOrderStatus(id, 'completed')
}

export function getCategoryRevenueStats(): { category: string; revenue: number; order_count: number }[] {
  const rows = db.prepare(`
    SELECT 
      t.category,
      COALESCE(SUM(o.total_price), 0) as revenue,
      COUNT(o.id) as order_count
    FROM tools t
    LEFT JOIN orders o ON t.id = o.tool_id AND o.status = 'completed'
    GROUP BY t.category
    ORDER BY revenue DESC
  `).all() as { category: string; revenue: number; order_count: number }[]
  return rows
}
