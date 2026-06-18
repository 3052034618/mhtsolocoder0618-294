export type ToolCategory =
  | '电动工具'
  | '手动工具'
  | '户外装备'
  | '数码设备'
  | '清洁设备'
  | '厨房用具';

export type UserRole = 'user' | 'admin';

export type OrderStatus = 'pending' | 'confirmed' | 'picked' | 'returned' | 'completed' | 'cancelled';

export interface User {
  id: number;
  username: string;
  email: string;
  phone?: string;
  avatar?: string;
  role: UserRole;
  creditScore: number;
  balance?: number;
  createdAt: string;
  updatedAt: string;
  nickname?: string;
}

export interface Tool {
  id: number;
  name: string;
  title?: string;
  category: ToolCategory | string;
  description: string;
  pricePerDay: number;
  price?: number;
  priceUnit?: 'hour' | 'day' | 'week' | 'month' | 'once';
  deposit: number;
  imageUrl?: string;
  coverImage?: string;
  images?: string[];
  ownerId: number;
  owner?: User;
  location?: string;
  status: 'available' | 'rented' | 'maintenance' | 'offline';
  rating: number;
  reviewCount: number;
  viewCount?: number;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Order {
  id: number;
  orderNo: string;
  userId: number;
  buyerId?: number;
  toolId: number;
  tool?: Tool;
  startDate: string;
  endDate: string;
  rentalStartDate?: string;
  rentalEndDate?: string;
  totalDays: number;
  totalPrice: number;
  totalAmount?: number;
  deposit: number;
  status: OrderStatus;
  pickupMethod: 'pickup' | 'delivery';
  paymentMethod?: string;
  address?: string;
  deliveryAddress?: string;
  remark?: string;
  notes?: string;
  sellerId?: number;
  seller?: User;
  paymentTime?: string;
  pickupPhotos?: string[];
  returnPhotos?: string[];
  depositRefunded?: boolean;
  depositRefundAmount?: number;
  damageDescription?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: number;
  orderId: number;
  userId: number;
  toolId: number;
  user?: User;
  rating: number;
  content: string;
  images?: string[];
  createdAt: string;
}

export interface Category {
  id: number;
  name: string;
  icon: string;
  count: number;
}

export interface ApiResponse<T = unknown> {
  code: number;
  message: string;
  data: T;
}

export interface LoginRequest {
  email?: string;
  password: string;
  username?: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  phone?: string;
  nickname?: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface PaginationParams {
  page: number;
  pageSize: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages?: number;
}

export interface CreateOrderRequest {
  toolId: number;
  startDate: string;
  endDate: string;
  pickupMethod: 'pickup' | 'delivery';
  address?: string;
  remark?: string;
}
