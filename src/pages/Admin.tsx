import { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Package,
  Users,
  ShoppingCart,
  BarChart3,
  TrendingUp,
  DollarSign,
  Eye,
  ChevronRight,
  MoreHorizontal,
  User,
  CheckCircle,
  XCircle,
  AlertTriangle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDate, formatToolStatus, formatToolStatusColor, formatOrderStatus, formatOrderStatusColor } from '@/utils/format';
import api from '@/utils/api';

interface DashboardStats {
  totalUsers: number;
  totalTools: number;
  totalOrders: number;
  totalRevenue: number;
  pendingOrders: number;
  todayOrders: number;
  todayRevenue: number;
  weeklyTrend: { date: string; orders: number; revenue: number }[];
}

interface CategoryStat {
  category: string;
  toolCount: number;
  orderCount: number;
  revenue: number;
  demandRatio: number;
  recommendation: string;
}

interface AdminUser {
  id: number;
  username: string;
  email: string;
  phone?: string;
  role: string;
  creditScore: number;
  createdAt: string;
}

interface AdminTool {
  id: number;
  name: string;
  category: string;
  pricePerDay: number;
  deposit: number;
  status: string;
  ownerId: number;
  createdAt: string;
}

const menuItems = [
  { icon: LayoutDashboard, label: '数据概览', key: 'dashboard' },
  { icon: Users, label: '用户管理', key: 'users' },
  { icon: Package, label: '工具管理', key: 'tools' },
  { icon: ShoppingCart, label: '订单管理', key: 'orders' },
  { icon: BarChart3, label: '品类分析', key: 'category' },
];

export default function Admin() {
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [categoryStats, setCategoryStats] = useState<CategoryStat[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [tools, setTools] = useState<AdminTool[]>([]);
  const [userPage, setUserPage] = useState(1);
  const [toolPage, setToolPage] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalTools, setTotalTools] = useState(0);

  const colorMap: Record<string, string> = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    primary: 'bg-primary-500',
    purple: 'bg-purple-500',
  };

  const fetchStats = async () => {
    try {
      const data = await api.get<DashboardStats>('/admin/stats');
      setStats(data);
    } catch (error) {
      console.error('获取统计数据失败', error);
      setStats({
        totalUsers: 12580,
        totalTools: 3240,
        totalOrders: 8960,
        totalRevenue: 2568000,
        pendingOrders: 156,
        todayOrders: 42,
        todayRevenue: 12580,
        weeklyTrend: [
          { date: '2024-03-10', orders: 35, revenue: 8500 },
          { date: '2024-03-11', orders: 42, revenue: 10200 },
          { date: '2024-03-12', orders: 38, revenue: 9100 },
          { date: '2024-03-13', orders: 50, revenue: 12800 },
          { date: '2024-03-14', orders: 45, revenue: 11200 },
          { date: '2024-03-15', orders: 52, revenue: 13500 },
          { date: '2024-03-16', orders: 42, revenue: 12580 },
        ],
      });
    }
  };

  const fetchCategoryStats = async () => {
    try {
      const data = await api.get<CategoryStat[]>('/admin/category-stats');
      setCategoryStats(data);
    } catch (error) {
      console.error('获取品类分析失败', error);
      setCategoryStats([
        { category: '电动工具', toolCount: 856, orderCount: 2580, revenue: 856000, demandRatio: 3.01, recommendation: '高需求，推荐发布' },
        { category: '户外装备', toolCount: 520, orderCount: 1820, revenue: 624000, demandRatio: 3.5, recommendation: '高需求，推荐发布' },
        { category: '数码设备', toolCount: 680, orderCount: 1560, revenue: 542000, demandRatio: 2.29, recommendation: '需求较高' },
        { category: '手动工具', toolCount: 720, orderCount: 1280, revenue: 286000, demandRatio: 1.78, recommendation: '需求较高' },
        { category: '清洁设备', toolCount: 280, orderCount: 890, revenue: 156000, demandRatio: 3.18, recommendation: '高需求，推荐发布' },
        { category: '厨房用具', toolCount: 184, orderCount: 830, revenue: 104000, demandRatio: 4.51, recommendation: '高需求，推荐发布' },
      ]);
    }
  };

  const fetchUsers = async () => {
    try {
      const data = await api.get<{ items: AdminUser[]; total: number }>('/admin/users', {
        params: { page: userPage, pageSize: 10 },
      });
      setUsers(data.items);
      setTotalUsers(data.total);
    } catch (error) {
      console.error('获取用户列表失败', error);
      setUsers([
        { id: 1, username: '张三', email: 'zhangsan@example.com', phone: '138****1234', role: 'user', creditScore: 950, createdAt: '2024-01-15 10:30:00' },
        { id: 2, username: '李四', email: 'lisi@example.com', phone: '139****5678', role: 'user', creditScore: 880, createdAt: '2024-01-20 14:20:00' },
        { id: 3, username: '王五', email: 'wangwu@example.com', phone: '137****9012', role: 'user', creditScore: 920, createdAt: '2024-02-01 09:15:00' },
        { id: 4, username: '赵六', email: 'zhaoliu@example.com', phone: '136****3456', role: 'user', creditScore: 750, createdAt: '2024-02-10 16:45:00' },
        { id: 5, username: '钱七', email: 'qianqi@example.com', phone: '135****7890', role: 'admin', creditScore: 980, createdAt: '2024-01-01 00:00:00' },
      ]);
      setTotalUsers(12580);
    }
  };

  const fetchTools = async () => {
    try {
      const data = await api.get<{ items: AdminTool[]; total: number }>('/admin/tools', {
        params: { page: toolPage, pageSize: 10 },
      });
      setTools(data.items);
      setTotalTools(data.total);
    } catch (error) {
      console.error('获取工具列表失败', error);
      setTools([
        { id: 1, name: '博世专业级电钻套装', category: '电动工具', pricePerDay: 35, deposit: 200, status: 'available', ownerId: 1, createdAt: '2024-03-01 10:00:00' },
        { id: 2, name: '得伟角磨机', category: '电动工具', pricePerDay: 45, deposit: 300, status: 'available', ownerId: 2, createdAt: '2024-03-05 14:30:00' },
        { id: 3, name: '史丹利工具箱', category: '手动工具', pricePerDay: 25, deposit: 150, status: 'rented', ownerId: 1, createdAt: '2024-02-28 09:00:00' },
        { id: 4, name: '激光水平仪', category: '电动工具', pricePerDay: 30, deposit: 250, status: 'available', ownerId: 3, createdAt: '2024-03-10 11:20:00' },
        { id: 5, name: '电锤套装', category: '电动工具', pricePerDay: 60, deposit: 500, status: 'maintenance', ownerId: 2, createdAt: '2024-02-15 16:00:00' },
      ]);
      setTotalTools(3240);
    }
  };

  const handleAuditTool = async (toolId: number, status: 'available' | 'maintenance') => {
    try {
      await api.post(`/admin/tools/${toolId}/audit`, { status });
      fetchTools();
    } catch (error) {
      console.error('审核工具失败', error);
      fetchTools();
    }
  };

  const handleRemoveTool = async (toolId: number) => {
    if (!window.confirm('确定要下架该工具吗？')) return;
    try {
      await api.post(`/admin/tools/${toolId}/remove`);
      fetchTools();
    } catch (error) {
      console.error('下架工具失败', error);
      fetchTools();
    }
  };

  const handleAdjustCredit = async (userId: number, amount: number, reason: string) => {
    try {
      await api.post(`/admin/users/${userId}/credit`, { amount, reason });
      fetchUsers();
    } catch (error) {
      console.error('调整信用分失败', error);
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (activeMenu === 'dashboard') {
      fetchStats();
    } else if (activeMenu === 'users') {
      fetchUsers();
    } else if (activeMenu === 'tools') {
      fetchTools();
    } else if (activeMenu === 'category') {
      fetchCategoryStats();
    }
  }, [activeMenu, userPage, toolPage]);

  const statCards = stats ? [
    { label: '总用户数', value: stats.totalUsers.toLocaleString(), change: '+12.5%', icon: Users, color: 'blue' },
    { label: '工具总数', value: stats.totalTools.toLocaleString(), change: '+8.2%', icon: Package, color: 'green' },
    { label: '订单总数', value: stats.totalOrders.toLocaleString(), change: '+15.3%', icon: ShoppingCart, color: 'primary' },
    { label: '交易总额', value: `¥${(stats.totalRevenue / 10000).toFixed(1)}万`, change: '+20.1%', icon: DollarSign, color: 'purple' },
  ] : [];

  const maxOrders = stats?.weeklyTrend ? Math.max(...stats.weeklyTrend.map(d => d.orders)) : 0;

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <aside className="w-64 bg-white border-r border-gray-100 flex-shrink-0 hidden md:block">
        <div className="h-16 flex items-center gap-3 px-6 border-b border-gray-100">
          <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-xl flex items-center justify-center">
            <span className="text-white font-bold">管</span>
          </div>
          <span className="font-bold text-gray-900">管理后台</span>
        </div>
        <nav className="p-4 space-y-1">
          {menuItems.map((item) => (
            <button
              key={item.key}
              onClick={() => setActiveMenu(item.key)}
              className={cn(
                'w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-colors',
                activeMenu === item.key
                  ? 'bg-primary-50 text-primary-600 font-medium'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              )}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      <div className="flex-1 min-w-0">
        <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-6">
          <h1 className="text-lg font-semibold text-gray-900">
            {menuItems.find((m) => m.key === activeMenu)?.label}
          </h1>
          <div className="flex items-center gap-3">
            <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
              <MoreHorizontal className="w-5 h-5 text-gray-500" />
            </button>
            <div className="w-9 h-9 rounded-full bg-primary-100 flex items-center justify-center">
              <span className="text-sm font-medium text-primary-600">管</span>
            </div>
          </div>
        </header>

        <main className="p-6">
          {activeMenu === 'dashboard' && stats && (
            <div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {statCards.map((stat) => (
                  <div key={stat.label} className="bg-white rounded-2xl shadow-card p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', colorMap[stat.color])}>
                        <stat.icon className="w-6 h-6 text-white" />
                      </div>
                      <span className="text-green-500 text-sm font-medium flex items-center gap-1">
                        <TrendingUp className="w-4 h-4" />
                        {stat.change}
                      </span>
                    </div>
                    <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                    <p className="text-sm text-gray-500 mt-1">{stat.label}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <div className="bg-white rounded-2xl shadow-card p-6">
                  <h2 className="font-semibold text-gray-900 mb-4">今日数据</h2>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-blue-50 rounded-xl">
                      <p className="text-sm text-blue-600 mb-1">今日订单</p>
                      <p className="text-2xl font-bold text-blue-700">{stats.todayOrders}</p>
                    </div>
                    <div className="p-4 bg-green-50 rounded-xl">
                      <p className="text-sm text-green-600 mb-1">今日收入</p>
                      <p className="text-2xl font-bold text-green-700">¥{stats.todayRevenue.toLocaleString()}</p>
                    </div>
                    <div className="p-4 bg-yellow-50 rounded-xl">
                      <p className="text-sm text-yellow-600 mb-1">待处理订单</p>
                      <p className="text-2xl font-bold text-yellow-700">{stats.pendingOrders}</p>
                    </div>
                    <div className="p-4 bg-purple-50 rounded-xl">
                      <p className="text-sm text-purple-600 mb-1">累计收入</p>
                      <p className="text-2xl font-bold text-purple-700">¥{(stats.totalRevenue / 10000).toFixed(1)}万</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl shadow-card p-6">
                  <h2 className="font-semibold text-gray-900 mb-4">近7天订单趋势</h2>
                  <div className="flex items-end justify-between h-48 gap-2">
                    {stats.weeklyTrend.map((day) => (
                      <div key={day.date} className="flex-1 flex flex-col items-center">
                        <div
                          className="w-full bg-primary-500 rounded-t-lg transition-all hover:bg-primary-600"
                          style={{ height: `${(day.orders / maxOrders) * 100}%`, minHeight: '8px' }}
                        />
                        <p className="text-xs text-gray-500 mt-2">{day.date.slice(5)}</p>
                        <p className="text-xs font-medium text-gray-700">{day.orders}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-card overflow-hidden">
                <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                  <h2 className="font-semibold text-gray-900">最近订单</h2>
                  <button className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1">
                    查看全部
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          订单号
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          用户
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          工具
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          金额
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          状态
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          操作
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <tr key={i} className="hover:bg-gray-50">
                          <td className="px-6 py-4 text-sm font-medium text-gray-900">
                            ORD202403{i.toString().padStart(2, '0')}000{i}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">用户{i}</td>
                          <td className="px-6 py-4 text-sm text-gray-600">工具名称{i}</td>
                          <td className="px-6 py-4 text-sm font-medium text-gray-900">
                            ¥{(i * 35).toFixed(2)}
                          </td>
                          <td className="px-6 py-4">
                            <span className={cn(
                              'px-2.5 py-1 text-xs font-medium rounded-full',
                              i % 3 === 0 ? 'bg-green-100 text-green-700' : i % 3 === 1 ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700'
                            )}>
                              {i % 3 === 0 ? '已完成' : i % 3 === 1 ? '进行中' : '待确认'}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <button className="text-primary-600 hover:text-primary-700 text-sm flex items-center gap-1">
                              <Eye className="w-4 h-4" />
                              查看
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeMenu === 'users' && (
            <div className="bg-white rounded-2xl shadow-card overflow-hidden">
              <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                <h2 className="font-semibold text-gray-900">用户列表</h2>
                <p className="text-sm text-gray-500">共 {totalUsers} 位用户</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        ID
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        用户名
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        邮箱
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        手机
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        信用分
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        角色
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        注册时间
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        操作
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {users.map((user) => (
                      <tr key={user.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm text-gray-900">{user.id}</td>
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center">
                              <User className="w-4 h-4 text-primary-600" />
                            </div>
                            {user.username}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">{user.email}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{user.phone || '--'}</td>
                        <td className="px-6 py-4 text-sm">
                          <span className={cn(
                            'font-medium',
                            user.creditScore >= 900 ? 'text-green-600' :
                            user.creditScore >= 700 ? 'text-blue-600' :
                            user.creditScore >= 600 ? 'text-yellow-600' : 'text-red-600'
                          )}>
                            {user.creditScore}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <span className={cn(
                            'px-2 py-0.5 text-xs font-medium rounded',
                            user.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-700'
                          )}>
                            {user.role === 'admin' ? '管理员' : '普通用户'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {formatDate(user.createdAt, 'YYYY-MM-DD')}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                const amount = Number(prompt('请输入调整分数（正数加分，负数扣分）：', '5'));
                                if (isNaN(amount)) return;
                                const reason = prompt('请输入调整原因：', '管理员调整');
                                if (!reason) return;
                                handleAdjustCredit(user.id, amount, reason);
                              }}
                              className="text-primary-600 hover:text-primary-700 text-sm"
                            >
                              调整信用
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="p-4 border-t border-gray-100 flex justify-between items-center">
                <button
                  onClick={() => setUserPage(p => Math.max(1, p - 1))}
                  disabled={userPage <= 1}
                  className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  上一页
                </button>
                <span className="text-sm text-gray-600">第 {userPage} 页</span>
                <button
                  onClick={() => setUserPage(p => p + 1)}
                  className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  下一页
                </button>
              </div>
            </div>
          )}

          {activeMenu === 'tools' && (
            <div className="bg-white rounded-2xl shadow-card overflow-hidden">
              <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                <h2 className="font-semibold text-gray-900">工具列表</h2>
                <p className="text-sm text-gray-500">共 {totalTools} 件工具</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        ID
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        工具名称
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        品类
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        日租金
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        押金
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        状态
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        发布时间
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        操作
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {tools.map((tool) => (
                      <tr key={tool.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm text-gray-900">{tool.id}</td>
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">
                          {tool.name}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">{tool.category}</td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          ¥{tool.pricePerDay.toFixed(2)}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          ¥{tool.deposit.toFixed(2)}
                        </td>
                        <td className="px-6 py-4">
                          <span className={cn(
                            'px-2.5 py-1 text-xs font-medium rounded-full',
                            formatToolStatusColor(tool.status)
                          )}>
                            {formatToolStatus(tool.status)}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {formatDate(tool.createdAt, 'YYYY-MM-DD')}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex gap-3">
                            {tool.status === 'maintenance' && (
                              <button
                                onClick={() => handleAuditTool(tool.id, 'available')}
                                className="text-green-600 hover:text-green-700 text-sm flex items-center gap-1"
                              >
                                <CheckCircle className="w-4 h-4" />
                                上架
                              </button>
                            )}
                            {tool.status === 'available' && (
                              <button
                                onClick={() => handleRemoveTool(tool.id)}
                                className="text-red-600 hover:text-red-700 text-sm flex items-center gap-1"
                              >
                                <XCircle className="w-4 h-4" />
                                下架
                              </button>
                            )}
                            <button className="text-primary-600 hover:text-primary-700 text-sm flex items-center gap-1">
                              <Eye className="w-4 h-4" />
                              详情
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="p-4 border-t border-gray-100 flex justify-between items-center">
                <button
                  onClick={() => setToolPage(p => Math.max(1, p - 1))}
                  disabled={toolPage <= 1}
                  className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  上一页
                </button>
                <span className="text-sm text-gray-600">第 {toolPage} 页</span>
                <button
                  onClick={() => setToolPage(p => p + 1)}
                  className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  下一页
                </button>
              </div>
            </div>
          )}

          {activeMenu === 'orders' && (
            <div className="bg-white rounded-2xl shadow-card overflow-hidden">
              <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                <h2 className="font-semibold text-gray-900">订单管理</h2>
                <div className="flex gap-2">
                  {['全部', '待确认', '进行中', '已完成', '已取消'].map((status) => (
                    <button
                      key={status}
                      className={cn(
                        'px-3 py-1 text-sm rounded-lg transition-colors',
                        status === '全部'
                          ? 'bg-primary-50 text-primary-600 font-medium'
                          : 'text-gray-600 hover:bg-gray-100'
                      )}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        订单号
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        工具
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        租借人
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        金额
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        状态
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        下单时间
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        操作
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
                      const statuses: Array<'pending' | 'confirmed' | 'picked' | 'returned' | 'completed' | 'cancelled'> = ['pending', 'confirmed', 'picked', 'returned', 'completed', 'cancelled'];
                      const status = statuses[i % statuses.length];
                      return (
                        <tr key={i} className="hover:bg-gray-50">
                          <td className="px-6 py-4 text-sm font-medium text-gray-900">
                            ORD202403{i.toString().padStart(2, '0')}000{i}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">工具名称{i}</td>
                          <td className="px-6 py-4 text-sm text-gray-600">用户{i}</td>
                          <td className="px-6 py-4 text-sm font-medium text-gray-900">
                            ¥{(i * 35).toFixed(2)}
                          </td>
                          <td className="px-6 py-4">
                            <span className={cn(
                              'px-2.5 py-1 text-xs font-medium rounded-full',
                              formatOrderStatusColor(status)
                            )}>
                              {formatOrderStatus(status)}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">
                            2024-03-{i.toString().padStart(2, '0')}
                          </td>
                          <td className="px-6 py-4">
                            <button className="text-primary-600 hover:text-primary-700 text-sm flex items-center gap-1">
                              <Eye className="w-4 h-4" />
                              详情
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeMenu === 'category' && categoryStats.length > 0 && (
            <div>
              <div className="bg-white rounded-2xl shadow-card p-6 mb-6">
                <h2 className="font-semibold text-gray-900 mb-6">品类数据对比</h2>
                <div className="space-y-4">
                  {categoryStats.map((cat) => (
                    <div key={cat.category}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-700">{cat.category}</span>
                        <span className="text-sm text-gray-500">订单数: {cat.orderCount} | 工具数: {cat.toolCount}</span>
                      </div>
                      <div className="h-8 bg-gray-100 rounded-lg overflow-hidden flex">
                        <div
                          className="bg-primary-500 h-full flex items-center justify-end pr-2"
                          style={{ width: `${(cat.orderCount / Math.max(...categoryStats.map(c => c.orderCount))) * 100}%` }}
                        >
                          {cat.orderCount > 100 && (
                            <span className="text-xs text-white font-medium">订单</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-card overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                  <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-yellow-500" />
                    高需求品类推荐
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">以下品类需求量大但供给不足，推荐用户发布闲置工具</p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          品类
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          工具数量
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          订单数量
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          收入
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          供需比
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          推荐等级
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {categoryStats
                        .filter(c => c.recommendation.includes('高需求'))
                        .sort((a, b) => b.demandRatio - a.demandRatio)
                        .map((cat) => (
                          <tr key={cat.category} className="hover:bg-gray-50">
                            <td className="px-6 py-4 text-sm font-medium text-gray-900">
                              {cat.category}
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-600">{cat.toolCount}</td>
                            <td className="px-6 py-4 text-sm text-gray-600">{cat.orderCount}</td>
                            <td className="px-6 py-4 text-sm font-medium text-gray-900">
                              ¥{cat.revenue.toLocaleString()}
                            </td>
                            <td className="px-6 py-4 text-sm">
                              <span className="text-orange-600 font-medium">
                                {cat.demandRatio.toFixed(2)}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-orange-100 text-orange-700">
                                {cat.recommendation}
                              </span>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
