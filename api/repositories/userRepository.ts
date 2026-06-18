import { db } from '@/api/db/index.js'
import type { User, RegisterRequest } from '@/shared/types.js'

export interface UserCreateData extends RegisterRequest {
  password_hash: string
}

export function findUserById(id: number): Omit<User, 'password_hash'> | undefined {
  const row = db.prepare('SELECT id, username, email, phone, avatar, role, credit_score, created_at, updated_at FROM users WHERE id = ?').get(id)
  return row as Omit<User, 'password_hash'> | undefined
}

export function findUserByEmail(email: string): User | undefined {
  const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email)
  return row as User | undefined
}

export function findUserByUsername(username: string): User | undefined {
  const row = db.prepare('SELECT * FROM users WHERE username = ?').get(username)
  return row as User | undefined
}

export function createUser(data: UserCreateData): Omit<User, 'password_hash'> {
  const stmt = db.prepare(`
    INSERT INTO users (username, email, password_hash, phone)
    VALUES (?, ?, ?, ?)
  `)
  const result = stmt.run(data.username, data.email, data.password_hash, data.phone || null)
  const userId = result.lastInsertRowid as number
  return findUserById(userId)!
}

export function updateUser(id: number, data: Partial<Pick<User, 'username' | 'email' | 'phone' | 'avatar'>>): void {
  const fields: string[] = []
  const values: unknown[] = []

  if (data.username !== undefined) {
    fields.push('username = ?')
    values.push(data.username)
  }
  if (data.email !== undefined) {
    fields.push('email = ?')
    values.push(data.email)
  }
  if (data.phone !== undefined) {
    fields.push('phone = ?')
    values.push(data.phone)
  }
  if (data.avatar !== undefined) {
    fields.push('avatar = ?')
    values.push(data.avatar)
  }

  if (fields.length > 0) {
    fields.push('updated_at = datetime(\'now\')')
    values.push(id)
    const stmt = db.prepare(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`)
    stmt.run(...values)
  }
}

export function updateCreditScore(userId: number, score: number): void {
  db.prepare('UPDATE users SET credit_score = ?, updated_at = datetime(\'now\') WHERE id = ?').run(score, userId)
}

export function listUsers(page: number, pageSize: number): { items: Omit<User, 'password_hash'>[]; total: number } {
  const offset = (page - 1) * pageSize
  const items = db.prepare(`
    SELECT id, username, email, phone, avatar, role, credit_score, created_at, updated_at
    FROM users
    ORDER BY id DESC
    LIMIT ? OFFSET ?
  `).all(pageSize, offset) as Omit<User, 'password_hash'>[]

  const total = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number }
  return { items, total: total.count }
}

export function countUsers(): number {
  const row = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number }
  return row.count
}

export function deleteUser(id: number): void {
  db.prepare('DELETE FROM users WHERE id = ?').run(id)
}
