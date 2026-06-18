import { create } from 'zustand';
import type { Tool, PaginatedResponse, PaginationParams } from '@/types';
import api from '@/utils/api';

const mockTools: Tool[] = [
  {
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
    location: '北京市朝阳区',
    status: 'available',
    rating: 4.8,
    reviewCount: 128,
    viewCount: 2560,
    createdAt: '2024-01-15T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z',
  },
  {
    id: 2,
    name: '得伟角磨机',
    title: '得伟角磨机',
    description: '20V无刷角磨机，切割打磨抛光多功能',
    category: '电动工具',
    pricePerDay: 45,
    price: 45,
    priceUnit: 'day',
    deposit: 300,
    imageUrl: '',
    coverImage: '',
    ownerId: 2,
    location: '北京市海淀区',
    status: 'available',
    rating: 4.9,
    reviewCount: 86,
    viewCount: 1890,
    createdAt: '2024-01-20T00:00:00Z',
    updatedAt: '2024-01-20T00:00:00Z',
  },
  {
    id: 3,
    name: '史丹利工具箱套装',
    title: '史丹利工具箱套装',
    description: '128件套综合工具组套，家用维修必备',
    category: '手动工具',
    pricePerDay: 25,
    price: 25,
    priceUnit: 'day',
    deposit: 150,
    imageUrl: '',
    coverImage: '',
    ownerId: 3,
    location: '北京市西城区',
    status: 'available',
    rating: 4.7,
    reviewCount: 256,
    viewCount: 3420,
    createdAt: '2024-02-01T00:00:00Z',
    updatedAt: '2024-02-01T00:00:00Z',
  },
  {
    id: 4,
    name: '激光水平仪',
    title: '激光水平仪',
    description: '高精度绿光水平仪，自动安平，2线3线5线可选',
    category: '测量工具',
    pricePerDay: 30,
    price: 30,
    priceUnit: 'day',
    deposit: 180,
    imageUrl: '',
    coverImage: '',
    ownerId: 4,
    location: '北京市东城区',
    status: 'available',
    rating: 4.6,
    reviewCount: 92,
    viewCount: 1560,
    createdAt: '2024-02-10T00:00:00Z',
    updatedAt: '2024-02-10T00:00:00Z',
  },
];

function normalizeTool(tool: Tool): Tool {
  return {
    ...tool,
    title: tool.title || tool.name,
    name: tool.name || tool.title,
    price: tool.price || tool.pricePerDay,
    pricePerDay: tool.pricePerDay || tool.price,
    priceUnit: tool.priceUnit || 'day',
    coverImage: tool.coverImage || tool.imageUrl,
    imageUrl: tool.imageUrl || tool.coverImage,
  };
}

interface ToolState {
  tools: Tool[];
  currentTool: Tool | null;
  isLoading: boolean;
  error: string | null;
  total: number;
  page: number;
  pageSize: number;
  fetchTools: (params?: PaginationParams & { category?: string; keyword?: string }) => Promise<void>;
  fetchToolById: (id: number) => Promise<void>;
  createTool: (data: Partial<Tool>) => Promise<Tool>;
  updateTool: (id: number, data: Partial<Tool>) => Promise<Tool>;
  deleteTool: (id: number) => Promise<void>;
  clearCurrentTool: () => void;
}

export const useToolStore = create<ToolState>((set) => ({
  tools: [],
  currentTool: null,
  isLoading: false,
  error: null,
  total: 0,
  page: 1,
  pageSize: 12,

  fetchTools: async (params) => {
    const paramsWithDefaults = { page: 1, pageSize: 12, ...params };
    set({ isLoading: true, error: null });
    try {
      const data = await api.get<PaginatedResponse<Tool>>('/tools', { params: paramsWithDefaults as Record<string, unknown> });
      const normalizedItems = data.items.map(normalizeTool);
      set({
        tools: normalizedItems,
        total: data.total,
        page: data.page,
        pageSize: data.pageSize,
        isLoading: false,
      });
    } catch (error) {
      set({
        tools: mockTools,
        total: mockTools.length,
        page: 1,
        pageSize: 12,
        isLoading: false,
      });
    }
  },

  fetchToolById: async (id: number) => {
    set({ isLoading: true, error: null });
    try {
      const tool = await api.get<Tool>(`/tools/${id}`);
      set({ currentTool: normalizeTool(tool), isLoading: false });
    } catch (error) {
      const mockTool = mockTools.find((t) => t.id === id) || mockTools[0];
      set({ currentTool: normalizeTool(mockTool), isLoading: false });
    }
  },

  createTool: async (data: Partial<Tool>) => {
    set({ isLoading: true, error: null });
    try {
      const tool = await api.post<Tool>('/tools', data);
      set({ isLoading: false });
      return normalizeTool(tool);
    } catch (error) {
      const newTool: Tool = {
        id: Date.now(),
        name: data.name || data.title || '',
        title: data.title || data.name || '',
        description: data.description || '',
        category: data.category || '电动工具',
        pricePerDay: data.pricePerDay || data.price || 0,
        price: data.price || data.pricePerDay || 0,
        priceUnit: data.priceUnit || 'day',
        deposit: data.deposit || 0,
        imageUrl: data.imageUrl || data.coverImage || '',
        coverImage: data.coverImage || data.imageUrl || '',
        ownerId: 1,
        status: 'available',
        rating: 0,
        reviewCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      set((state) => ({
        tools: [newTool, ...state.tools],
        isLoading: false,
      }));
      return newTool;
    }
  },

  updateTool: async (id: number, data: Partial<Tool>) => {
    set({ isLoading: true, error: null });
    try {
      const tool = await api.put<Tool>(`/tools/${id}`, data);
      set({ isLoading: false });
      return normalizeTool(tool);
    } catch (error) {
      set((state) => ({
        tools: state.tools.map((t) =>
          t.id === id ? normalizeTool({ ...t, ...data }) : t
        ),
        currentTool: state.currentTool?.id === id
          ? normalizeTool({ ...state.currentTool, ...data })
          : state.currentTool,
        isLoading: false,
      }));
      return { id, ...data } as Tool;
    }
  },

  deleteTool: async (id: number) => {
    set({ isLoading: true, error: null });
    try {
      await api.delete(`/tools/${id}`);
      set((state) => ({
        tools: state.tools.filter((t) => t.id !== id),
        isLoading: false,
      }));
    } catch (error) {
      set((state) => ({
        tools: state.tools.filter((t) => t.id !== id),
        isLoading: false,
      }));
    }
  },

  clearCurrentTool: () => {
    set({ currentTool: null });
  },
}));

export default useToolStore;
