export type ToolCategory =
  | '电动工具'
  | '手动工具'
  | '户外装备'
  | '数码设备'
  | '清洁设备'
  | '厨房用具'

export type UserRole = 'user' | 'admin'

export type OrderStatus = 'pending' | 'confirmed' | 'picked' | 'returned' | 'completed' | 'cancelled'

export interface User {
  id: number
  username: string
  email: string
  password_hash: string
  phone?: string
  avatar?: string
  role: UserRole
  credit_score: number
  created_at: string
  updated_at: string
}

export interface Tool {
  id: number
  name: string
  category: ToolCategory
  description: string
  price_per_day: number
  deposit: number
  image_url?: string
  owner_id: number
  location?: string
  status: 'available' | 'rented' | 'maintenance'
  created_at: string
  updated_at: string
}

export interface TimeSlot {
  id: number
  tool_id: number
  date: string
  is_available: boolean
  created_at: string
}

export interface Order {
  id: number
  order_no: string
  user_id: number
  tool_id: number
  start_date: string
  end_date: string
  total_days: number
  total_price: number
  deposit: number
  status: OrderStatus
  pickup_method: 'pickup' | 'delivery'
  address?: string
  remark?: string
  pickup_photos_json?: string
  return_photos_json?: string
  deposit_refunded?: number
  deposit_refund_amount?: number
  damage_description?: string
  created_at: string
  updated_at: string
}

export interface Review {
  id: number
  order_id: number
  user_id: number
  tool_id: number
  rating: number
  content: string
  images?: string
  created_at: string
}

export interface CreditRecord {
  id: number
  user_id: number
  type: 'deposit' | 'deduct' | 'refund'
  amount: number
  reason: string
  order_id?: number
  balance_after: number
  created_at: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  username: string
  email: string
  password: string
  phone?: string
}

export interface AuthResponse {
  token: string
  user: Omit<User, 'password_hash'>
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  page_size: number
  total_pages: number
}

export interface ToolQueryParams {
  category?: ToolCategory
  keyword?: string
  min_price?: number
  max_price?: number
  page?: number
  page_size?: number
  sort_by?: 'price' | 'rating' | 'created_at'
  sort_order?: 'asc' | 'desc'
}

export interface CreateOrderRequest {
  tool_id: number
  start_date: string
  end_date: string
  pickup_method: 'pickup' | 'delivery'
  address?: string
  remark?: string
}

export interface CreateReviewRequest {
  order_id: number
  rating: number
  content: string
  images?: string[]
}

export interface DashboardStats {
  total_users: number
  total_tools: number
  total_orders: number
  total_revenue: number
  pending_orders: number
}

export interface CategoryStats {
  category: ToolCategory
  tool_count: number
  order_count: number
  revenue: number
}
