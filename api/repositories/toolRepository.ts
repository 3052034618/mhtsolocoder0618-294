import { db } from '@/api/db/index.js'
import type { Tool, ToolCategory, TimeSlot, ToolQueryParams } from '@/shared/types.js'

export interface ToolCreateData {
  name: string
  category: ToolCategory
  description: string
  price_per_day: number
  deposit: number
  image_url?: string
  owner_id: number
  location?: string
}

export function findToolById(id: number): Tool | undefined {
  const row = db.prepare('SELECT * FROM tools WHERE id = ?').get(id)
  return row as Tool | undefined
}

export function createTool(data: ToolCreateData): Tool {
  const stmt = db.prepare(`
    INSERT INTO tools (name, category, description, price_per_day, deposit, image_url, owner_id, location)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `)
  const result = stmt.run(
    data.name,
    data.category,
    data.description,
    data.price_per_day,
    data.deposit,
    data.image_url || null,
    data.owner_id,
    data.location || null,
  )
  const toolId = result.lastInsertRowid as number
  return findToolById(toolId)!
}

export function updateTool(id: number, data: Partial<ToolCreateData & { status: string }>): void {
  const fields: string[] = []
  const values: unknown[] = []

  const allowed = ['name', 'category', 'description', 'price_per_day', 'deposit', 'image_url', 'location', 'status'] as const
  for (const key of allowed) {
    if (data[key] !== undefined) {
      fields.push(`${key} = ?`)
      values.push(data[key])
    }
  }

  if (fields.length > 0) {
    fields.push('updated_at = datetime(\'now\')')
    values.push(id)
    const stmt = db.prepare(`UPDATE tools SET ${fields.join(', ')} WHERE id = ?`)
    stmt.run(...values)
  }
}

export function deleteTool(id: number): void {
  db.prepare('DELETE FROM tools WHERE id = ?').run(id)
}

export function queryTools(params: ToolQueryParams): { items: Tool[]; total: number } {
  const where: string[] = []
  const values: unknown[] = []

  if (params.category) {
    where.push('category = ?')
    values.push(params.category)
  }

  if (params.keyword) {
    where.push('(name LIKE ? OR description LIKE ?)')
    values.push(`%${params.keyword}%`, `%${params.keyword}%`)
  }

  if (params.min_price !== undefined) {
    where.push('price_per_day >= ?')
    values.push(params.min_price)
  }

  if (params.max_price !== undefined) {
    where.push('price_per_day <= ?')
    values.push(params.max_price)
  }

  where.push('status = ?')
  values.push('available')

  const whereClause = where.length > 0 ? `WHERE ${where.join(' AND ')}` : ''

  const page = params.page || 1
  const pageSize = params.page_size || 10
  const offset = (page - 1) * pageSize

  let orderBy = 'created_at DESC'
  if (params.sort_by) {
    const sortOrder = params.sort_order || 'desc'
    orderBy = `${params.sort_by} ${sortOrder.toUpperCase()}`
  }

  const items = db.prepare(`
    SELECT * FROM tools
    ${whereClause}
    ORDER BY ${orderBy}
    LIMIT ? OFFSET ?
  `).all(...values, pageSize, offset) as Tool[]

  const totalRow = db.prepare(`
    SELECT COUNT(*) as count FROM tools
    ${whereClause}
  `).get(...values) as { count: number }

  return { items, total: totalRow.count }
}

export function countTools(): number {
  const row = db.prepare('SELECT COUNT(*) as count FROM tools').get() as { count: number }
  return row.count
}

export function getToolAvailableSlots(toolId: number, startDate: string, endDate: string): TimeSlot[] {
  const rows = db.prepare(`
    SELECT * FROM tool_available_slots
    WHERE tool_id = ? AND date >= ? AND date <= ?
    ORDER BY date ASC
  `).all(toolId, startDate, endDate) as TimeSlot[]
  return rows
}

export function setToolAvailableSlots(toolId: number, dates: string[]): void {
  const insertStmt = db.prepare(`
    INSERT OR IGNORE INTO tool_available_slots (tool_id, date, is_available)
    VALUES (?, ?, 1)
  `)

  const updateStmt = db.prepare(`
    UPDATE tool_available_slots SET is_available = 1
    WHERE tool_id = ? AND date = ?
  `)

  const tx = db.transaction((toolId: number, dates: string[]) => {
    for (const date of dates) {
      insertStmt.run(toolId, date)
      updateStmt.run(toolId, date)
    }
  })

  tx(toolId, dates)
}

export function markSlotsUnavailable(toolId: number, startDate: string, endDate: string): void {
  db.prepare(`
    UPDATE tool_available_slots
    SET is_available = 0
    WHERE tool_id = ? AND date >= ? AND date <= ?
  `).run(toolId, startDate, endDate)
}

export function markSlotsAvailable(toolId: number, startDate: string, endDate: string): void {
  db.prepare(`
    UPDATE tool_available_slots
    SET is_available = 1
    WHERE tool_id = ? AND date >= ? AND date <= ?
  `).run(toolId, startDate, endDate)
}

export function checkToolAvailability(toolId: number, startDate: string, endDate: string): boolean {
  const row = db.prepare(`
    SELECT COUNT(*) as count
    FROM tool_available_slots
    WHERE tool_id = ? AND date >= ? AND date <= ? AND is_available = 0
  `).get(toolId, startDate, endDate) as { count: number }
  return row.count === 0
}

export function getToolsByCategory(category: ToolCategory): Tool[] {
  const rows = db.prepare('SELECT * FROM tools WHERE category = ? AND status = ? ORDER BY created_at DESC').all(category, 'available') as Tool[]
  return rows
}

export function getCategoryStats(): { category: ToolCategory; tool_count: number }[] {
  const rows = db.prepare(`
    SELECT category, COUNT(*) as tool_count
    FROM tools
    GROUP BY category
    ORDER BY tool_count DESC
  `).all() as { category: ToolCategory; tool_count: number }[]
  return rows
}
