import { create } from 'zustand';
import type { Order, PaginatedResponse, PaginationParams, Tool, User } from '@/types';
import api from '@/utils/api';

const mockTool: Tool = {
  id: 1,
  name: '博世专业级电钻套装',
  title: '博世专业级电钻套装',
  description: '18V锂电钻，多功能家用电动螺丝刀，带多种批头',
  category: '电动工具',
  pricePerDay: 35,
  price: 35,
  priceUnit: 'day',
  deposit: 200,
  imageUrl: '',
  coverImage: '',
  ownerId: 1,
  status: 'available',
  rating: 4.8,
  reviewCount: 128,
  viewCount: 2560,
  createdAt: '2024-01-15T00:00:00Z',
  updatedAt: '2024-01-15T00:00:00Z',
};

const mockOwner: User = {
  id: 1,
  username: 'toolmaster',
  email: 'toolmaster@example.com',
  role: 'user',
  creditScore: 950,
  balance: 0,
  nickname: '工具达人',
  createdAt: '2023-06-15T00:00:00Z',
  updatedAt: '2023-06-15T00:00:00Z',
};

const mockOrders: Order[] = [
  {
    id: 1,
    orderNo: 'ORD202403150001',
    userId: 2,
    buyerId: 2,
    toolId: 1,
    tool: { ...mockTool, owner: mockOwner },
    startDate: '2024-03-15',
    endDate: '2024-03-18',
    rentalStartDate: '2024-03-15',
    rentalEndDate: '2024-03-18',
    totalDays: 3,
    totalPrice: 105,
    totalAmount: 105,
    deposit: 200,
    status: 'pending',
    pickupMethod: 'pickup',
    paymentMethod: 'balance',
    sellerId: 1,
    createdAt: '2024-03-15 10:30:00',
    updatedAt: '2024-03-15 10:30:00',
  },
  {
    id: 2,
    orderNo: 'ORD202403100002',
    userId: 2,
    buyerId: 2,
    toolId: 2,
    tool: {
      ...mockTool,
      id: 2,
      name: '得伟角磨机',
      title: '得伟角磨机',
      pricePerDay: 45,
      price: 45,
      deposit: 300,
      owner: mockOwner,
    },
    startDate: '2024-03-10',
    endDate: '2024-03-13',
    rentalStartDate: '2024-03-10',
    rentalEndDate: '2024-03-13',
    totalDays: 3,
    totalPrice: 135,
    totalAmount: 135,
    deposit: 300,
    status: 'completed',
    pickupMethod: 'delivery',
    paymentMethod: 'balance',
    address: '北京市朝阳区xxx街道xxx小区',
    deliveryAddress: '北京市朝阳区xxx街道xxx小区',
    sellerId: 3,
    createdAt: '2024-03-10 08:00:00',
    updatedAt: '2024-03-13 18:00:00',
  },
];

function normalizeOrder(order: Order): Order {
  return {
    ...order,
    userId: order.userId || order.buyerId,
    buyerId: order.buyerId || order.userId,
    startDate: order.startDate || order.rentalStartDate,
    endDate: order.endDate || order.rentalEndDate,
    rentalStartDate: order.rentalStartDate || order.startDate,
    rentalEndDate: order.rentalEndDate || order.endDate,
    totalPrice: order.totalPrice || order.totalAmount,
    totalAmount: order.totalAmount || order.totalPrice,
    pickupMethod: order.pickupMethod || (order.paymentMethod === 'delivery' ? 'delivery' : 'pickup'),
    address: order.address || order.deliveryAddress,
    deliveryAddress: order.deliveryAddress || order.address,
    remark: order.remark || order.notes,
    notes: order.notes || order.remark,
  };
}

interface OrderState {
  orders: Order[];
  currentOrder: Order | null;
  isLoading: boolean;
  error: string | null;
  total: number;
  page: number;
  pageSize: number;
  fetchOrders: (params?: PaginationParams & { status?: string }) => Promise<void>;
  fetchOrderById: (id: number) => Promise<void>;
  createOrder: (data: Partial<Order>) => Promise<Order>;
  updateOrderStatus: (id: number, status: string) => Promise<void>;
  cancelOrder: (id: number, reason?: string) => Promise<void>;
  confirmOrder: (id: number) => Promise<void>;
  rejectOrder: (id: number) => Promise<void>;
  pickupOrder: (id: number, photos: string[]) => Promise<void>;
  returnOrder: (id: number, photos: string[], condition: 'good' | 'damaged', refundAmount?: number, damageDescription?: string) => Promise<void>;
  completeOrder: (id: number) => Promise<void>;
  clearCurrentOrder: () => void;
}

export const useOrderStore = create<OrderState>((set) => ({
  orders: [],
  currentOrder: null,
  isLoading: false,
  error: null,
  total: 0,
  page: 1,
  pageSize: 10,

  fetchOrders: async (params) => {
    const paramsWithDefaults = { page: 1, pageSize: 10, ...params };
    set({ isLoading: true, error: null });
    try {
      const data = await api.get<PaginatedResponse<Order>>('/orders', { params: paramsWithDefaults as Record<string, unknown> });
      const normalizedItems = data.items.map(normalizeOrder);
      set({
        orders: normalizedItems,
        total: data.total,
        page: data.page,
        pageSize: data.pageSize,
        isLoading: false,
      });
    } catch (error) {
      let filteredOrders = mockOrders;
      if (params?.status && params.status !== 'all') {
        filteredOrders = mockOrders.filter((o) => o.status === params.status);
      }
      set({
        orders: filteredOrders,
        total: filteredOrders.length,
        page: 1,
        pageSize: 10,
        isLoading: false,
      });
    }
  },

  fetchOrderById: async (id: number) => {
    set({ isLoading: true, error: null });
    try {
      const order = await api.get<Order>(`/orders/${id}`);
      set({ currentOrder: normalizeOrder(order), isLoading: false });
    } catch (error) {
      const mockOrder = mockOrders.find((o) => o.id === id) || mockOrders[0];
      set({ currentOrder: normalizeOrder(mockOrder), isLoading: false });
    }
  },

  createOrder: async (data: Partial<Order>) => {
    set({ isLoading: true, error: null });
    try {
      const order = await api.post<Order>('/orders', data);
      set({ isLoading: false });
      return normalizeOrder(order);
    } catch (error) {
      const newOrder: Order = {
        id: Date.now(),
        orderNo: `ORD${Date.now()}`,
        userId: 2,
        buyerId: 2,
        toolId: data.toolId || 1,
        tool: mockTool,
        startDate: data.startDate || data.rentalStartDate || '',
        endDate: data.endDate || data.rentalEndDate || '',
        rentalStartDate: data.rentalStartDate || data.startDate || '',
        rentalEndDate: data.rentalEndDate || data.endDate || '',
        totalDays: data.totalDays || 1,
        totalPrice: data.totalPrice || data.totalAmount || 0,
        totalAmount: data.totalAmount || data.totalPrice || 0,
        deposit: data.deposit || 0,
        status: 'pending',
        pickupMethod: data.pickupMethod || 'pickup',
        paymentMethod: data.paymentMethod || 'balance',
        address: data.address || data.deliveryAddress,
        deliveryAddress: data.deliveryAddress || data.address,
        remark: data.remark || data.notes,
        notes: data.notes || data.remark,
        sellerId: 1,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      set((state) => ({
        orders: [newOrder, ...state.orders],
        isLoading: false,
      }));
      return newOrder;
    }
  },

  updateOrderStatus: async (id: number, status: string) => {
    set({ isLoading: true, error: null });
    try {
      await api.post(`/orders/${id}/status`, { status });
      set((state) => ({
        orders: state.orders.map((o) =>
          o.id === id ? { ...o, status: status as Order['status'] } : o
        ),
        currentOrder: state.currentOrder?.id === id
          ? { ...state.currentOrder, status: status as Order['status'] }
          : state.currentOrder,
        isLoading: false,
      }));
    } catch (error) {
      set((state) => ({
        orders: state.orders.map((o) =>
          o.id === id ? { ...o, status: status as Order['status'] } : o
        ),
        currentOrder: state.currentOrder?.id === id
          ? { ...state.currentOrder, status: status as Order['status'] }
          : state.currentOrder,
        isLoading: false,
      }));
    }
  },

  cancelOrder: async (id: number, reason?: string) => {
    set({ isLoading: true, error: null });
    try {
      await api.post(`/orders/${id}/cancel`, { reason });
      set((state) => ({
        orders: state.orders.map((o) =>
          o.id === id ? { ...o, status: 'cancelled' as const } : o
        ),
        currentOrder: state.currentOrder?.id === id
          ? { ...state.currentOrder, status: 'cancelled' as const }
          : state.currentOrder,
        isLoading: false,
      }));
    } catch (error) {
      set((state) => ({
        orders: state.orders.map((o) =>
          o.id === id ? { ...o, status: 'cancelled' as const } : o
        ),
        currentOrder: state.currentOrder?.id === id
          ? { ...state.currentOrder, status: 'cancelled' as const }
          : state.currentOrder,
        isLoading: false,
      }));
    }
  },

  confirmOrder: async (id: number) => {
    set({ isLoading: true, error: null });
    try {
      await api.post(`/orders/${id}/confirm`);
      set((state) => ({
        orders: state.orders.map((o) =>
          o.id === id ? { ...o, status: 'confirmed' as const } : o
        ),
        currentOrder: state.currentOrder?.id === id
          ? { ...state.currentOrder, status: 'confirmed' as const }
          : state.currentOrder,
        isLoading: false,
      }));
    } catch (error) {
      set({ isLoading: false, error: error instanceof Error ? error.message : '确认订单失败' });
      throw error;
    }
  },

  rejectOrder: async (id: number) => {
    set({ isLoading: true, error: null });
    try {
      await api.post(`/orders/${id}/reject`);
      set((state) => ({
        orders: state.orders.map((o) =>
          o.id === id ? { ...o, status: 'cancelled' as const } : o
        ),
        currentOrder: state.currentOrder?.id === id
          ? { ...state.currentOrder, status: 'cancelled' as const }
          : state.currentOrder,
        isLoading: false,
      }));
    } catch (error) {
      set({ isLoading: false, error: error instanceof Error ? error.message : '拒绝订单失败' });
      throw error;
    }
  },

  pickupOrder: async (id: number, photos: string[]) => {
    set({ isLoading: true, error: null });
    try {
      await api.post(`/orders/${id}/pickup`, { photos });
      set((state) => ({
        orders: state.orders.map((o) =>
          o.id === id ? { ...o, status: 'picked' as const, pickupPhotos: photos } : o
        ),
        currentOrder: state.currentOrder?.id === id
          ? { ...state.currentOrder, status: 'picked' as const, pickupPhotos: photos }
          : state.currentOrder,
        isLoading: false,
      }));
    } catch (error) {
      set({ isLoading: false, error: error instanceof Error ? error.message : '确认取件失败' });
      throw error;
    }
  },

  returnOrder: async (id: number, photos: string[], condition: 'good' | 'damaged', refundAmount?: number, damageDescription?: string) => {
    set({ isLoading: true, error: null });
    try {
      await api.post(`/orders/${id}/return`, { photos, condition, refundAmount, damageDescription });
      set((state) => ({
        orders: state.orders.map((o) =>
          o.id === id ? { 
            ...o, 
            status: 'returned' as const, 
            returnPhotos: photos,
            depositRefunded: true,
            depositRefundAmount: refundAmount ?? o.deposit,
            damageDescription,
          } : o
        ),
        currentOrder: state.currentOrder?.id === id
          ? { 
              ...state.currentOrder, 
              status: 'returned' as const, 
              returnPhotos: photos,
              depositRefunded: true,
              depositRefundAmount: refundAmount ?? state.currentOrder.deposit,
              damageDescription,
            }
          : state.currentOrder,
        isLoading: false,
      }));
    } catch (error) {
      set({ isLoading: false, error: error instanceof Error ? error.message : '确认归还失败' });
      throw error;
    }
  },

  completeOrder: async (id: number) => {
    set({ isLoading: true, error: null });
    try {
      await api.post(`/orders/${id}/complete`);
      set((state) => ({
        orders: state.orders.map((o) =>
          o.id === id ? { ...o, status: 'completed' as const } : o
        ),
        currentOrder: state.currentOrder?.id === id
          ? { ...state.currentOrder, status: 'completed' as const }
          : state.currentOrder,
        isLoading: false,
      }));
    } catch (error) {
      set({ isLoading: false, error: error instanceof Error ? error.message : '完成订单失败' });
      throw error;
    }
  },

  clearCurrentOrder: () => {
    set({ currentOrder: null });
  },
}));

export default useOrderStore;
