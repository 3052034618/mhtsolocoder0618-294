import { findUserById, updateUser, listUsers, countUsers, deleteUser, updateCreditScore } from '@/api/repositories/userRepository.js'
import { getUserCreditRecords as getCreditRecords, createCreditRecord } from '@/api/repositories/creditRepository.js'
import type { User, PaginatedResponse, CreditRecord } from '@/shared/types.js'

export class UserServiceError extends Error {
  statusCode: number

  constructor(message: string, statusCode: number = 400) {
    super(message)
    this.statusCode = statusCode
  }
}

export function getUserById(id: number): Omit<User, 'password_hash'> | undefined {
  return findUserById(id)
}

export function updateProfile(userId: number, data: Partial<Pick<User, 'username' | 'phone' | 'avatar'>>): void {
  const user = findUserById(userId)
  if (!user) {
    throw new UserServiceError('用户不存在', 404)
  }

  updateUser(userId, data)
}

export function getAllUsers(page: number = 1, pageSize: number = 10): PaginatedResponse<Omit<User, 'password_hash'>> {
  const { items, total } = listUsers(page, pageSize)
  const totalPages = Math.ceil(total / pageSize)

  return {
    items,
    total,
    page,
    page_size: pageSize,
    total_pages: totalPages,
  }
}

export function getUserStats(): { total: number } {
  return { total: countUsers() }
}

export function removeUser(id: number): void {
  const user = findUserById(id)
  if (!user) {
    throw new UserServiceError('用户不存在', 404)
  }
  deleteUser(id)
}

export function getUserCreditRecords(userId: number, page: number = 1, pageSize: number = 10): PaginatedResponse<CreditRecord> {
  const user = findUserById(userId)
  if (!user) {
    throw new UserServiceError('用户不存在', 404)
  }

  const { items, total } = getCreditRecords(userId, page, pageSize)
  const totalPages = Math.ceil(total / pageSize)

  return {
    items,
    total,
    page,
    page_size: pageSize,
    total_pages: totalPages,
  }
}

export function adjustUserCredit(userId: number, amount: number, reason: string, operatorId?: number): void {
  void operatorId;
  const user = findUserById(userId)
  if (!user) {
    throw new UserServiceError('用户不存在', 404)
  }

  const newScore = user.credit_score + amount
  if (newScore < 0) {
    throw new UserServiceError('信用分不能低于0', 400)
  }
  if (newScore > 1000) {
    throw new UserServiceError('信用分不能超过1000', 400)
  }

  updateCreditScore(userId, newScore)

  createCreditRecord({
    user_id: userId,
    type: amount > 0 ? 'deposit' : 'deduct',
    amount: Math.abs(amount),
    reason,
    balance_after: newScore,
  })
}
