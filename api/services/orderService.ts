import {
  findOrderById,
  createOrder,
  listUserOrders,
  listAllOrders,
  confirmOrder,
  cancelOrder,
  completeOrder,
  countOrders,
  getTotalRevenue,
  findOrderByOrderNo,
  pickOrder,
  returnOrder,
} from '@/api/repositories/orderRepository.js'
import { findToolById, markSlotsUnavailable, markSlotsAvailable, checkToolAvailability } from '@/api/repositories/toolRepository.js'
import { findUserById, updateCreditScore } from '@/api/repositories/userRepository.js'
import { createCreditRecord } from '@/api/repositories/creditRepository.js'
import type { Order, PaginatedResponse, OrderStatus, CreateOrderRequest } from '@/shared/types.js'

export class OrderServiceError extends Error {
  statusCode: number

  constructor(message: string, statusCode: number = 400) {
    super(message)
    this.statusCode = statusCode
  }
}

function generateOrderNo(): string {
  const timestamp = Date.now().toString()
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0')
  return `ORD${timestamp}${random}`
}

function calculateDays(startDate: string, endDate: string): number {
  const start = new Date(startDate)
  const end = new Date(endDate)
  const diffTime = Math.abs(end.getTime() - start.getTime())
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  return diffDays + 1
}

function addCredit(userId: number, amount: number, reason: string, orderId?: number): void {
  const user = findUserById(userId)
  if (!user) return

  const newScore = user.credit_score + amount
  updateCreditScore(userId, newScore)

  createCreditRecord({
    user_id: userId,
    type: amount > 0 ? 'deposit' : 'deduct',
    amount: Math.abs(amount),
    reason,
    order_id: orderId,
    balance_after: newScore,
  })
}

export function getOrderById(id: number): Order | undefined {
  return findOrderById(id)
}

export function getOrderByNo(orderNo: string): Order | undefined {
  return findOrderByOrderNo(orderNo)
}

export function createNewOrder(userId: number, data: CreateOrderRequest): Order {
  const user = findUserById(userId)
  if (!user) {
    throw new OrderServiceError('用户不存在', 404)
  }

  const tool = findToolById(data.tool_id)
  if (!tool) {
    throw new OrderServiceError('工具不存在', 404)
  }

  if (tool.status !== 'available') {
    throw new OrderServiceError('该工具当前不可租赁')
  }

  if (!data.start_date || !data.end_date) {
    throw new OrderServiceError('请选择租赁起止日期')
  }

  const startDate = new Date(data.start_date)
  const endDate = new Date(data.end_date)
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  if (startDate < today) {
    throw new OrderServiceError('开始日期不能早于今天')
  }

  if (endDate < startDate) {
    throw new OrderServiceError('结束日期不能早于开始日期')
  }

  const available = checkToolAvailability(data.tool_id, data.start_date, data.end_date)
  if (!available) {
    throw new OrderServiceError('该时间段工具已被预订')
  }

  const totalDays = calculateDays(data.start_date, data.end_date)
  const totalPrice = totalDays * tool.price_per_day

  const orderNo = generateOrderNo()

  const order = createOrder({
    ...data,
    order_no: orderNo,
    user_id: userId,
    total_days: totalDays,
    total_price: totalPrice,
    deposit: tool.deposit,
  })

  markSlotsUnavailable(data.tool_id, data.start_date, data.end_date)

  return order
}

export function getUserOrders(
  userId: number,
  page: number = 1,
  pageSize: number = 10,
  status?: OrderStatus,
): PaginatedResponse<Order> {
  const { items, total } = listUserOrders(userId, page, pageSize, status)
  const totalPages = Math.ceil(total / pageSize)

  return {
    items,
    total,
    page,
    page_size: pageSize,
    total_pages: totalPages,
  }
}

export function getAllOrders(
  page: number = 1,
  pageSize: number = 10,
  status?: OrderStatus,
): PaginatedResponse<Order> {
  const { items, total } = listAllOrders(page, pageSize, status)
  const totalPages = Math.ceil(total / pageSize)

  return {
    items,
    total,
    page,
    page_size: pageSize,
    total_pages: totalPages,
  }
}

export function confirmOrderById(orderId: number, ownerId: number): void {
  const order = findOrderById(orderId)
  if (!order) {
    throw new OrderServiceError('订单不存在', 404)
  }

  const tool = findToolById(order.tool_id)
  if (!tool) {
    throw new OrderServiceError('工具不存在', 404)
  }

  if (tool.owner_id !== ownerId) {
    throw new OrderServiceError('无权确认他人订单', 403)
  }

  if (order.status !== 'pending') {
    throw new OrderServiceError('订单状态不允许确认')
  }

  confirmOrder(orderId)
}

export function rejectOrderById(orderId: number, ownerId: number): void {
  const order = findOrderById(orderId)
  if (!order) {
    throw new OrderServiceError('订单不存在', 404)
  }

  const tool = findToolById(order.tool_id)
  if (!tool) {
    throw new OrderServiceError('工具不存在', 404)
  }

  if (tool.owner_id !== ownerId) {
    throw new OrderServiceError('无权拒绝他人订单', 403)
  }

  if (order.status !== 'pending') {
    throw new OrderServiceError('订单状态不允许拒绝')
  }

  cancelOrder(orderId)
  markSlotsAvailable(order.tool_id, order.start_date, order.end_date)

  addCredit(tool.owner_id, -5, '无故拒单', orderId)
}

export function pickupOrderById(orderId: number, userId: number, photos: string[]): void {
  const order = findOrderById(orderId)
  if (!order) {
    throw new OrderServiceError('订单不存在', 404)
  }

  const tool = findToolById(order.tool_id)
  if (!tool) {
    throw new OrderServiceError('工具不存在', 404)
  }

  if (order.user_id !== userId && tool.owner_id !== userId) {
    throw new OrderServiceError('无权操作此订单', 403)
  }

  if (order.status !== 'confirmed') {
    throw new OrderServiceError('订单状态不允许取件')
  }

  const photosJson = JSON.stringify(photos)
  pickOrder(orderId, photosJson)
}

export function returnOrderById(
  orderId: number,
  ownerId: number,
  photos: string[],
  toolCondition: 'good' | 'damaged',
  refundAmount?: number,
  damageDescription?: string,
): void {
  const order = findOrderById(orderId)
  if (!order) {
    throw new OrderServiceError('订单不存在', 404)
  }

  const tool = findToolById(order.tool_id)
  if (!tool) {
    throw new OrderServiceError('工具不存在', 404)
  }

  if (tool.owner_id !== ownerId) {
    throw new OrderServiceError('无权确认归还', 403)
  }

  if (order.status !== 'picked') {
    throw new OrderServiceError('订单状态不允许归还')
  }

  const photosJson = JSON.stringify(photos)
  const actualRefundAmount = toolCondition === 'good' ? order.deposit : (refundAmount ?? order.deposit)

  returnOrder(orderId, photosJson, actualRefundAmount, damageDescription)

  const endDate = new Date(order.end_date)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  endDate.setHours(0, 0, 0, 0)

  if (toolCondition === 'good' && today <= endDate) {
    addCredit(order.user_id, 2, '按时归还工具', orderId)
  }

  if (toolCondition === 'damaged') {
    addCredit(order.user_id, -10, '损坏工具', orderId)
  }
}

export function completeOrderById(orderId: number): void {
  const order = findOrderById(orderId)
  if (!order) {
    throw new OrderServiceError('订单不存在', 404)
  }

  if (order.status !== 'returned') {
    throw new OrderServiceError('订单状态不允许完成')
  }

  completeOrder(orderId)
  markSlotsAvailable(order.tool_id, order.start_date, order.end_date)
}

export function cancelOrderById(orderId: number, userId: number): void {
  const order = findOrderById(orderId)
  if (!order) {
    throw new OrderServiceError('订单不存在', 404)
  }

  if (order.user_id !== userId) {
    throw new OrderServiceError('无权取消他人订单', 403)
  }

  if (order.status !== 'pending' && order.status !== 'confirmed') {
    throw new OrderServiceError('订单状态不允许取消')
  }

  cancelOrder(orderId)
  markSlotsAvailable(order.tool_id, order.start_date, order.end_date)
}

export function getOrderStats(): { total: number; pending: number; completed: number; revenue: number } {
  const total = countOrders()
  const pending = countOrders('pending')
  const completed = countOrders('completed')
  const revenue = getTotalRevenue()

  return { total, pending, completed, revenue }
}
