import { db } from '@/api/db/index.js'
import type { CreditRecord } from '@/shared/types.js'

export interface CreditRecordCreateData {
  user_id: number
  type: 'deposit' | 'deduct' | 'refund'
  amount: number
  reason: string
  order_id?: number
  balance_after: number
}

export function findCreditRecordById(id: number): CreditRecord | undefined {
  const row = db.prepare('SELECT * FROM credit_records WHERE id = ?').get(id)
  return row as CreditRecord | undefined
}

export function createCreditRecord(data: CreditRecordCreateData): CreditRecord {
  const stmt = db.prepare(`
    INSERT INTO credit_records (user_id, type, amount, reason, order_id, balance_after)
    VALUES (?, ?, ?, ?, ?, ?)
  `)
  const result = stmt.run(
    data.user_id,
    data.type,
    data.amount,
    data.reason,
    data.order_id || null,
    data.balance_after,
  )
  const recordId = result.lastInsertRowid as number
  return findCreditRecordById(recordId)!
}

export function getUserCreditRecords(userId: number, page: number, pageSize: number): {
  items: CreditRecord[]
  total: number
} {
  const offset = (page - 1) * pageSize
  const items = db.prepare(`
    SELECT * FROM credit_records
    WHERE user_id = ?
    ORDER BY created_at DESC
    LIMIT ? OFFSET ?
  `).all(userId, pageSize, offset) as CreditRecord[]

  const totalRow = db.prepare(`
    SELECT COUNT(*) as count FROM credit_records
    WHERE user_id = ?
  `).get(userId) as { count: number }

  return { items, total: totalRow.count }
}

export function listAllCreditRecords(page: number, pageSize: number): {
  items: CreditRecord[]
  total: number
} {
  const offset = (page - 1) * pageSize
  const items = db.prepare(`
    SELECT * FROM credit_records
    ORDER BY created_at DESC
    LIMIT ? OFFSET ?
  `).all(pageSize, offset) as CreditRecord[]

  const totalRow = db.prepare('SELECT COUNT(*) as count FROM credit_records').get() as { count: number }
  return { items, total: totalRow.count }
}

export function countCreditRecords(): number {
  const row = db.prepare('SELECT COUNT(*) as count FROM credit_records').get() as { count: number }
  return row.count
}

export function getLatestCreditRecord(userId: number): CreditRecord | undefined {
  const row = db.prepare(`
    SELECT * FROM credit_records
    WHERE user_id = ?
    ORDER BY created_at DESC
    LIMIT 1
  `).get(userId) as CreditRecord | undefined
  return row
}
