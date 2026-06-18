import { useParams } from 'react-router-dom';
import { Star, Eye, Tag, Calendar, MapPin, Shield, Clock, MessageCircle } from 'lucide-react';
import { useState, useEffect } from 'react';
import { formatPrice, formatDate, formatToolStatus, formatToolStatusColor, formatNumber } from '@/utils/format';
import { cn } from '@/lib/utils';
import StarRating from '@/components/StarRating';
import ToolCard from '@/components/ToolCard';
import useToolStore from '@/stores/toolStore';
import type { Review, Tool } from '@/types';
import api from '@/utils/api';

export default function ToolDetail() {
  const { id } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState('detail');
  const { currentTool, fetchToolById, isLoading } = useToolStore();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [similarTools, setSimilarTools] = useState<Tool[]>([]);

  useEffect(() => {
    if (id) {
      fetchToolById(Number(id));
    }
  }, [id, fetchToolById]);

  useEffect(() => {
    if (id) {
      api.get<{ items: Review[]; total: number }>(`/reviews/tool/${id}`)
        .then((data) => setReviews(data.items || []))
        .catch(() => {
          setReviews([
            {
              id: 1,
              orderId: 1,
              userId: 10,
              toolId: Number(id),
              user: {
                id: 10,
                username: 'user1',
                email: 'user1@example.com',
                creditScore: 800,
                role: 'user',
                nickname: '小明',
                createdAt: '2023-01-01',
                updatedAt: '2023-01-01',
              },
              rating: 5,
              content: '工具非常好用，动力强劲，电池续航也不错。',
              createdAt: '2024-03-15',
            },
            {
              id: 2,
              orderId: 2,
              userId: 11,
              toolId: Number(id),
              user: {
                id: 11,
                username: 'user2',
                email: 'user2@example.com',
                creditScore: 750,
                role: 'user',
                nickname: '小李',
                createdAt: '2023-02-01',
                updatedAt: '2023-02-01',
              },
              rating: 4,
              content: '整体还不错，就是配件稍微有点少。',
              createdAt: '2024-03-10',
            },
          ]);
        });
    }
  }, [id]);

  useEffect(() => {
    api.get<{ items: Tool[]; total: number }>('/tools', { params: { page: 1, pageSize: 4 } })
      .then((data) => {
        const items = (data.items || []).filter((t: Tool) => t.id !== Number(id));
        setSimilarTools(items.slice(0, 4));
      })
      .catch(() => {
        setSimilarTools([
          {
            id: 101,
            name: '得伟无刷电钻',
            title: '得伟无刷电钻',
            description: '20V无刷锂电钻，大扭矩专业级',
            category: '电动工具',
            pricePerDay: 40,
            price: 40,
            priceUnit: 'day',
            deposit: 250,
            imageUrl: '',
            coverImage: '',
            ownerId: 5,
            status: 'available',
            rating: 4.7,
            reviewCount: 64,
            viewCount: 1280,
            createdAt: '2024-02-01',
            updatedAt: '2024-02-01',
          },
          {
            id: 102,
            name: '牧田充电式起子电钻',
            title: '牧田充电式起子电钻',
            description: '18V锂电钻，轻巧便携高效',
            category: '电动工具',
            pricePerDay: 38,
            price: 38,
            priceUnit: 'day',
            deposit: 220,
            imageUrl: '',
            coverImage: '',
            ownerId: 6,
            status: 'available',
            rating: 4.6,
            reviewCount: 42,
            viewCount: 980,
            createdAt: '2024-02-05',
            updatedAt: '2024-02-05',
          },
        ]);
      });
  }, [id]);

  const tool = currentTool;

  if (isLoading && !tool) {
    return (
      <div className="py-8 animate-fade-in">
        <div className="container mx-auto px-4">
          <div className="animate-pulse">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <div className="aspect-[4/3] bg-gray-200 rounded-2xl" />
                <div className="h-64 bg-gray-200 rounded-2xl" />
              </div>
              <div className="space-y-6">
                <div className="h-96 bg-gray-200 rounded-2xl" />
                <div className="h-48 bg-gray-200 rounded-2xl" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!tool) {
    return (
      <div className="py-8 animate-fade-in">
        <div className="container mx-auto px-4 text-center py-20">
          <Tag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">工具不存在</p>
        </div>
      </div>
    );
  }

  return (
    <div className="py-8 animate-fade-in">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl overflow-hidden shadow-card">
              <div className="aspect-[4/3] bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center">
                {tool.coverImage || tool.imageUrl ? (
                  <img
                    src={tool.coverImage || tool.imageUrl}
                    alt={tool.title || tool.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Tag className="w-24 h-24 text-primary-300" />
                )}
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-card overflow-hidden">
              <div className="flex border-b border-gray-100">
                {['detail', 'reviews', 'specs'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={cn(
                      'px-6 py-4 font-medium text-sm transition-colors relative',
                      activeTab === tab
                        ? 'text-primary-600'
                        : 'text-gray-600 hover:text-gray-900'
                    )}
                  >
                    {tab === 'detail' && '商品详情'}
                    {tab === 'reviews' && `用户评价 (${tool.reviewCount})`}
                    {tab === 'specs' && '规格参数'}
                    {activeTab === tab && (
                      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-500" />
                    )}
                  </button>
                ))}
              </div>
              <div className="p-6">
                {activeTab === 'detail' && (
                  <div className="prose max-w-none">
                    <p className="text-gray-600 leading-relaxed">{tool.description}</p>
                    <div className="mt-6">
                      <h4 className="font-semibold text-gray-900 mb-3">工具特点</h4>
                      <ul className="space-y-2 text-gray-600">
                        <li className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-primary-500 mt-2 flex-shrink-0" />
                          <span>高品质品牌，性能可靠</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-primary-500 mt-2 flex-shrink-0" />
                          <span>多档位调节，适应不同场景</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-primary-500 mt-2 flex-shrink-0" />
                          <span>人体工学设计，握持舒适</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-primary-500 mt-2 flex-shrink-0" />
                          <span>配件齐全，开箱即用</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                )}

                {activeTab === 'reviews' && (
                  <div className="space-y-6">
                    {reviews.length === 0 ? (
                      <div className="py-8 text-center text-gray-500">
                        暂无评价
                      </div>
                    ) : (
                      reviews.map((review) => (
                        <div key={review.id} className="pb-6 border-b border-gray-100 last:border-0 last:pb-0">
                          <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                              <span className="text-sm font-medium text-primary-600">
                                {review.user?.nickname?.[0] || review.user?.username?.[0] || '用'}
                              </span>
                            </div>
                            <div className="flex-1">
                              <p className="font-medium text-gray-900">
                                {review.user?.nickname || review.user?.username || '用户'}
                              </p>
                              <StarRating rating={review.rating} size={14} />
                            </div>
                            <span className="text-sm text-gray-400">
                              {formatDate(review.createdAt, 'YYYY-MM-DD')}
                            </span>
                          </div>
                          <p className="text-gray-600">{review.content}</p>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {activeTab === 'specs' && (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-gray-50 rounded-xl">
                      <p className="text-sm text-gray-500">分类</p>
                      <p className="font-medium text-gray-900 mt-1">{tool.category}</p>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-xl">
                      <p className="text-sm text-gray-500">押金</p>
                      <p className="font-medium text-gray-900 mt-1">¥{tool.deposit.toFixed(2)}</p>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-xl">
                      <p className="text-sm text-gray-500">日租金</p>
                      <p className="font-medium text-gray-900 mt-1">¥{tool.pricePerDay || tool.price}</p>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-xl">
                      <p className="text-sm text-gray-500">评分</p>
                      <p className="font-medium text-gray-900 mt-1">{tool.rating.toFixed(1)}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-card p-6 sticky top-24">
              <span className={cn(
                'inline-block px-3 py-1 text-xs font-medium rounded-full mb-3',
                formatToolStatusColor(tool.status)
              )}>
                {formatToolStatus(tool.status)}
              </span>
              <h1 className="text-2xl font-bold text-gray-900 mb-3">{tool.title || tool.name}</h1>
              
              <div className="flex items-center gap-4 mb-4">
                <div className="flex items-center gap-1">
                  <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                  <span className="font-semibold text-gray-900">{tool.rating}</span>
                  <span className="text-gray-400 text-sm">({tool.reviewCount}评价)</span>
                </div>
                <div className="flex items-center gap-1 text-gray-400">
                  <Eye className="w-4 h-4" />
                  <span className="text-sm">{formatNumber(tool.viewCount || 0)} 浏览</span>
                </div>
              </div>

              <div className="text-3xl font-bold text-primary-600 mb-6">
                {formatPrice(tool.price || tool.pricePerDay || 0, tool.priceUnit || 'day')}
              </div>

              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <span>可租日期：随时可用</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <MapPin className="w-4 h-4 text-gray-400" />
                  <span>位置: {tool.location || '同城自提 / 快递'}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Shield className="w-4 h-4 text-gray-400" />
                  <span>平台保障，安全交易</span>
                </div>
              </div>

              <div className="space-y-3">
                <button className="w-full py-3 bg-primary-500 hover:bg-primary-600 text-white font-semibold rounded-xl transition-colors shadow-lg shadow-primary-500/20">
                  立即租赁
                </button>
                <button className="w-full py-3 border border-primary-500 text-primary-600 hover:bg-primary-50 font-semibold rounded-xl transition-colors flex items-center justify-center gap-2">
                  <MessageCircle className="w-5 h-5" />
                  联系卖家
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-card p-6">
              <h3 className="font-semibold text-gray-900 mb-4">卖家信息</h3>
              <div className="flex items-center gap-4 mb-4">
                <div className="w-14 h-14 rounded-full bg-primary-100 flex items-center justify-center">
                  <span className="text-lg font-bold text-primary-600">
                    {tool.owner?.nickname?.[0] || tool.owner?.username?.[0] || '工'}
                  </span>
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">
                    {tool.owner?.nickname || tool.owner?.username || '工具主人'}
                  </p>
                  <p className="text-sm text-gray-500">信用分: {tool.owner?.creditScore || '--'}</p>
                </div>
              </div>
              <div className="flex items-center gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <span>入驻 {tool.owner?.createdAt ? formatDate(tool.owner.createdAt, 'YYYY年MM月') : '--'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <section className="mt-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">相关推荐</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {similarTools.map((t) => (
              <ToolCard key={t.id} tool={t} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
