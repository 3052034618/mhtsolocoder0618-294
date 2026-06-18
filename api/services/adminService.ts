import { db } from '@/api/db/index.js'
import { countUsers } from '@/api/repositories/userRepository.js'
import { countTools, getCategoryStats, findToolById, updateTool } from '@/api/repositories/toolRepository.js'
import { countOrders, getTotalRevenue, getCategoryRevenueStats } from '@/api/repositories/orderRepository.js'
import { countReviews } from '@/api/repositories/reviewRepository.js'
import type { DashboardStats, CategoryStats, ToolCategory, Tool } from '@/shared/types.js'

export function getDashboardStats(): DashboardStats & {
  today_orders: number
  today_revenue: number
  weekly_trend: { date: string; orders: number; revenue: number }[]
} {
  const totalUsers = countUsers()
  const totalTools = countTools()
  const totalOrders = countOrders()
  const totalRevenue = getTotalRevenue()
  const pendingOrders = countOrders('pending')

  const todayRow = db.prepare(`
    SELECT 
      COUNT(*) as today_orders,
      COALESCE(SUM(total_price), 0) as today_revenue
    FROM orders
    WHERE DATE(created_at) = DATE('now')
  `).get() as { today_orders: number; today_revenue: number }

  const weeklyTrend: { date: string; orders: number; revenue: number }[] = []
  for (let i = 6; i >= 0; i--) {
    const dateRow = db.prepare(`
      SELECT 
        DATE(created_at, 'localtime') as date,
        COUNT(*) as orders,
        COALESCE(SUM(total_price), 0) as revenue
      FROM orders
      WHERE DATE(created_at, 'localtime') = DATE('now', '-' || ? || ' days', 'localtime')
      GROUP BY DATE(created_at, 'localtime')
    `).get(i) as { date: string; orders: number; revenue: number } | undefined

    const date = new Date()
    date.setDate(date.getDate() - i)
    const dateStr = date.toISOString().split('T')[0]

    weeklyTrend.push({
      date: dateStr,
      orders: dateRow?.orders || 0,
      revenue: Math.round((dateRow?.revenue || 0) * 100) / 100,
    })
  }

  return {
    total_users: totalUsers,
    total_tools: totalTools,
    total_orders: totalOrders,
    total_revenue: Math.round(totalRevenue * 100) / 100,
    pending_orders: pendingOrders,
    today_orders: todayRow.today_orders,
    today_revenue: Math.round(todayRow.today_revenue * 100) / 100,
    weekly_trend: weeklyTrend,
  }
}

export function getCategoryAnalysis(): (CategoryStats & {
  demand_ratio: number
  recommendation: string
})[] {
  const toolStats = getCategoryStats()
  const revenueStats = getCategoryRevenueStats()

  const categoryMap = new Map<string, CategoryStats & { demand_ratio: number; recommendation: string }>()

  const allCategories: ToolCategory[] = ['电动工具', '手动工具', '户外装备', '数码设备', '清洁设备', '厨房用具']

  for (const cat of allCategories) {
    categoryMap.set(cat, {
      category: cat,
      tool_count: 0,
      order_count: 0,
      revenue: 0,
      demand_ratio: 0,
      recommendation: '',
    })
  }

  for (const stat of toolStats) {
    if (categoryMap.has(stat.category)) {
      const existing = categoryMap.get(stat.category)!
      existing.tool_count = stat.tool_count
    }
  }

  for (const stat of revenueStats) {
    if (categoryMap.has(stat.category)) {
      const existing = categoryMap.get(stat.category)!
      existing.order_count = stat.order_count
      existing.revenue = Math.round(stat.revenue * 100) / 100
    }
  }

  const result = Array.from(categoryMap.values())
  
  for (const cat of result) {
    cat.demand_ratio = cat.tool_count > 0 ? cat.order_count / cat.tool_count : 0
    if (cat.demand_ratio > 2 && cat.tool_count < 10) {
      cat.recommendation = '高需求，推荐发布'
    } else if (cat.demand_ratio > 1) {
      cat.recommendation = '需求较高'
    } else if (cat.tool_count > 50) {
      cat.recommendation = '供给充足'
    } else {
      cat.recommendation = '供需平衡'
    }
  }

  return result.sort((a, b) => b.revenue - a.revenue)
}

export function getSystemStats(): {
  total_users: number
  total_tools: number
  total_orders: number
  total_reviews: number
  total_revenue: number
} {
  const totalUsers = countUsers()
  const totalTools = countTools()
  const totalOrders = countOrders()
  const totalReviews = countReviews()
  const totalRevenue = getTotalRevenue()

  return {
    total_users: totalUsers,
    total_tools: totalTools,
    total_orders: totalOrders,
    total_reviews: totalReviews,
    total_revenue: Math.round(totalRevenue * 100) / 100,
  }
}

export function getAllAdminTools(
  page: number = 1,
  pageSize: number = 10,
  status?: string,
  category?: string,
): { items: Tool[]; total: number } {
  const offset = (page - 1) * pageSize
  let where = ''
  const params: unknown[] = []

  if (status) {
    where = 'WHERE status = ?'
    params.push(status)
  }

  if (category) {
    where = where ? `${where} AND category = ?` : 'WHERE category = ?'
    params.push(category)
  }

  const items = db.prepare(`
    SELECT * FROM tools
    ${where}
    ORDER BY created_at DESC
    LIMIT ? OFFSET ?
  `).all(...params, pageSize, offset) as Tool[]

  const totalRow = db.prepare(`
    SELECT COUNT(*) as count FROM tools
    ${where}
  `).get(...params) as { count: number }

  return { items, total: totalRow.count }
}

export function auditTool(toolId: number, status: 'available' | 'maintenance'): void {
  const tool = findToolById(toolId)
  if (!tool) {
    throw new Error('工具不存在')
  }
  updateTool(toolId, { status })
}

export function removeTool(toolId: number): void {
  const tool = findToolById(toolId)
  if (!tool) {
    throw new Error('工具不存在')
  }
  updateTool(toolId, { status: 'maintenance' })
}
