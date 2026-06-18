import { User, Package, Heart, Settings, CreditCard, Shield, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { formatCreditScore, formatCreditScoreColor } from '@/utils/format';
import useAuthStore from '@/stores/authStore';

const menuItems = [
  { icon: Package, label: '我的发布', href: '#' },
  { icon: Heart, label: '我的收藏', href: '#' },
  { icon: CreditCard, label: '我的钱包', href: '#' },
  { icon: Shield, label: '我的订单', href: '/orders' },
  { icon: Settings, label: '账号设置', href: '#' },
];

export default function Profile() {
  const { user, isLoading } = useAuthStore();

  const mockStats = [
    { label: '发布工具', value: 12 },
    { label: '租借次数', value: 28 },
    { label: '收藏工具', value: 45 },
    { label: '累计评价', value: 67 },
  ];

  return (
    <div className="py-8 animate-fade-in">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-card p-6 sticky top-24">
              <div className="flex flex-col items-center text-center pb-6 border-b border-gray-100">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center mb-4">
                  <User className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">
                  {user?.nickname || user?.username || '用户昵称'}
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  @{user?.username || 'username'}
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <span className={cn('text-sm font-medium', formatCreditScoreColor(user?.creditScore || 700))}>
                    信用分 {user?.creditScore || 700}
                  </span>
                  <span className="text-xs text-gray-400">
                    {formatCreditScore(user?.creditScore || 700)}
                  </span>
                </div>
                {isLoading && (
                  <div className="mt-2 text-xs text-gray-400">加载中...</div>
                )}
              </div>

              <nav className="mt-6 space-y-1">
                {menuItems.map((item) => (
                  <Link
                    key={item.label}
                    to={item.href}
                    className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-primary-50 hover:text-primary-600 rounded-xl transition-colors"
                  >
                    <item.icon className="w-5 h-5" />
                    <span className="font-medium">{item.label}</span>
                  </Link>
                ))}
              </nav>
            </div>
          </div>

          <div className="lg:col-span-3 space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {mockStats.map((stat) => (
                <div key={stat.label} className="bg-white rounded-2xl shadow-card p-6 text-center">
                  <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                  <p className="text-sm text-gray-500 mt-2">{stat.label}</p>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-2xl shadow-card p-6">
              <h3 className="font-semibold text-gray-900 mb-4">账户余额</h3>
              <div className="flex items-baseline gap-2 mb-4">
                <span className="text-4xl font-bold text-primary-600">
                  ¥{(user?.balance || 0).toFixed(2)}
                </span>
              </div>
              <div className="flex gap-3">
                <button className="px-6 py-2.5 bg-primary-500 hover:bg-primary-600 text-white font-medium rounded-xl transition-colors">
                  充值
                </button>
                <button className="px-6 py-2.5 border border-gray-200 text-gray-700 hover:bg-gray-50 font-medium rounded-xl transition-colors">
                  提现
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-card p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-semibold text-gray-900">最近活动</h3>
                <a href="#" className="text-sm text-primary-600 hover:text-primary-700">查看全部</a>
              </div>
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-start gap-4 py-3 border-b border-gray-50 last:border-0">
                    <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
                      <Clock className="w-5 h-5 text-primary-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-gray-900 font-medium">您的工具「博世电钻」被预订了</p>
                      <p className="text-sm text-gray-500 mt-1">2024-03-15 14:30</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
