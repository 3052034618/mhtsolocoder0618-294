import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatPrice, formatOrderStatus, formatOrderStatusColor, formatDate } from '@/utils/format';
import useOrderStore from '@/stores/orderStore';

const tabs = [
  { key: 'all', label: '全部订单' },
  { key: 'pending', label: '待确认' },
  { key: 'confirmed', label: '进行中' },
  { key: 'completed', label: '已完成' },
  { key: 'cancelled', label: '已取消' },
];

export default function Orders() {
  const [activeTab, setActiveTab] = useState('all');
  const { orders, fetchOrders, isLoading } = useOrderStore();

  useEffect(() => {
    const status = activeTab === 'all' ? undefined : activeTab;
    fetchOrders({ page: 1, pageSize: 10, status });
  }, [activeTab, fetchOrders]);

  return (
    <div className="py-8 animate-fade-in">
      <div className="container mx-auto px-4">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">我的订单</h1>

        <div className="bg-white rounded-2xl shadow-card overflow-hidden">
          <div className="flex border-b border-gray-100 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  'px-6 py-4 font-medium text-sm whitespace-nowrap transition-colors relative',
                  activeTab === tab.key
                    ? 'text-primary-600'
                    : 'text-gray-600 hover:text-gray-900'
                )}
              >
                {tab.label}
                {activeTab === tab.key && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-500" />
                )}
              </button>
            ))}
          </div>

          {isLoading ? (
            <div className="divide-y divide-gray-100">
              {[1, 2, 3].map((i) => (
                <div key={i} className="p-6 animate-pulse">
                  <div className="flex items-center justify-between mb-4">
                    <div className="h-4 bg-gray-200 rounded w-48" />
                    <div className="h-6 bg-gray-200 rounded w-20" />
                  </div>
                  <div className="flex gap-4">
                    <div className="w-24 h-24 bg-gray-200 rounded-xl" />
                    <div className="flex-1 space-y-3">
                      <div className="h-5 bg-gray-200 rounded w-2/3" />
                      <div className="h-4 bg-gray-200 rounded w-1/2" />
                      <div className="h-4 bg-gray-200 rounded w-1/3" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {orders.length === 0 ? (
                <div className="py-20 text-center">
                  <Package className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                  <p className="text-gray-500">暂无订单</p>
                  <Link
                    to="/"
                    className="inline-block mt-4 px-6 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-xl transition-colors"
                  >
                    去逛逛
                  </Link>
                </div>
              ) : (
                orders.map((order) => (
                  <div key={order.id} className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-4 text-sm">
                        <span className="text-gray-500">订单号: {order.orderNo}</span>
                        <span className="text-gray-400">|</span>
                        <span className="text-gray-500">{formatDate(order.createdAt)}</span>
                      </div>
                      <span className={cn(
                        'px-3 py-1 text-sm font-medium rounded-full',
                        formatOrderStatusColor(order.status)
                      )}>
                        {formatOrderStatus(order.status)}
                      </span>
                    </div>

                    <div className="flex gap-4">
                      <Link
                        to={`/tool/${order.toolId}`}
                        className="w-24 h-24 rounded-xl bg-gradient-to-br from-primary-100 to-primary-200 flex-shrink-0 flex items-center justify-center"
                      >
                        <Package className="w-10 h-10 text-primary-300" />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <Link
                          to={`/tool/${order.toolId}`}
                          className="text-lg font-medium text-gray-900 hover:text-primary-600 transition-colors line-clamp-1"
                        >
                          {order.tool?.title || order.tool?.name || '工具'}
                        </Link>
                        <p className="text-sm text-gray-500 mt-1">
                          租期: {formatDate(order.rentalStartDate || order.startDate, 'YYYY-MM-DD')} ~ {formatDate(order.rentalEndDate || order.endDate, 'YYYY-MM-DD')}
                        </p>
                        <p className="text-sm text-gray-500">
                          押金: ¥{order.deposit.toFixed(2)}
                        </p>
                      </div>
                      <div className="text-right flex flex-col items-end justify-between">
                        <div>
                          <p className="text-sm text-gray-500">租金合计</p>
                          <p className="text-xl font-bold text-primary-600">
                            ¥{(order.totalAmount || order.totalPrice).toFixed(2)}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          {order.status === 'pending' && (
                            <>
                              <button className="px-4 py-1.5 text-sm border border-gray-200 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
                                取消订单
                              </button>
                              <button className="px-4 py-1.5 text-sm bg-primary-500 hover:bg-primary-600 text-white rounded-lg transition-colors">
                                立即支付
                              </button>
                            </>
                          )}
                          {order.status === 'completed' && (
                            <button className="px-4 py-1.5 text-sm border border-primary-500 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors">
                              再次租赁
                            </button>
                          )}
                          <Link
                            to={`/order/${order.id}`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-sm text-gray-600 hover:text-primary-600 transition-colors"
                          >
                            详情
                            <ChevronRight className="w-4 h-4" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
