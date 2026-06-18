import { useParams, Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Package, MapPin, Calendar, Clock, CreditCard, Shield, User, MessageCircle, Camera, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Order } from '@/types';
import { formatDate, formatOrderStatus, formatPrice } from '@/utils/format';
import useOrderStore from '@/stores/orderStore';
import useAuthStore from '@/stores/authStore';

export default function OrderDetail() {
  const { id } = useParams<{ id: string }>();
  const { currentOrder, fetchOrderById, isLoading, confirmOrder, rejectOrder, pickupOrder, returnOrder, cancelOrder } = useOrderStore();
  const { user } = useAuthStore();
  const [showPickupModal, setShowPickupModal] = useState(false);
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [pickupPhotos, setPickupPhotos] = useState<string[]>([]);
  const [returnPhotos, setReturnPhotos] = useState<string[]>([]);
  const [toolCondition, setToolCondition] = useState<'good' | 'damaged'>('good');
  const [refundAmount, setRefundAmount] = useState<number>(0);
  const [damageDescription, setDamageDescription] = useState('');

  useEffect(() => {
    if (id) {
      fetchOrderById(Number(id));
    }
  }, [id, fetchOrderById]);

  useEffect(() => {
    if (currentOrder) {
      setRefundAmount(currentOrder.deposit);
    }
  }, [currentOrder]);

  const order: Order | null = currentOrder;

  const steps = [
    { status: 'pending', label: '待确认', done: false },
    { status: 'confirmed', label: '已确认', done: false },
    { status: 'picked', label: '已取件', done: false },
    { status: 'returned', label: '已归还', done: false },
    { status: 'completed', label: '已完成', done: false },
  ];

  const statusOrder = ['pending', 'confirmed', 'picked', 'returned', 'completed'];
  const currentStepIndex = order ? statusOrder.indexOf(order.status) : -1;
  const isCancelled = order?.status === 'cancelled';

  const completedSteps = steps.map((s, i) => ({
    ...s,
    done: i < currentStepIndex,
    current: i === currentStepIndex && !isCancelled,
  }));

  const isOwner = order?.tool?.owner?.id === user?.id || order?.sellerId === user?.id;
  const isBuyer = order?.buyerId === user?.id || order?.userId === user?.id;

  const handleConfirm = async () => {
    if (order) {
      await confirmOrder(order.id);
      fetchOrderById(order.id);
    }
  };

  const handleReject = async () => {
    if (order) {
      await rejectOrder(order.id);
      fetchOrderById(order.id);
    }
  };

  const handleCancel = async () => {
    if (order && window.confirm('确定要取消订单吗？')) {
      await cancelOrder(order.id);
      fetchOrderById(order.id);
    }
  };

  const handlePickup = async () => {
    if (order && pickupPhotos.length > 0) {
      await pickupOrder(order.id, pickupPhotos);
      setShowPickupModal(false);
      fetchOrderById(order.id);
    }
  };

  const handleReturn = async () => {
    if (order && returnPhotos.length > 0) {
      await returnOrder(order.id, returnPhotos, toolCondition, toolCondition === 'good' ? order.deposit : refundAmount, damageDescription);
      setShowReturnModal(false);
      fetchOrderById(order.id);
    }
  };

  const addPickupPhoto = () => {
    const newPhoto = `https://picsum.photos/400/300?random=${Date.now()}`;
    setPickupPhotos([...pickupPhotos, newPhoto]);
  };

  const addReturnPhoto = () => {
    const newPhoto = `https://picsum.photos/400/300?random=${Date.now()}`;
    setReturnPhotos([...returnPhotos, newPhoto]);
  };

  if (isLoading && !order) {
    return (
      <div className="py-8 animate-fade-in">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded w-48" />
            <div className="h-64 bg-gray-200 rounded-2xl" />
            <div className="h-48 bg-gray-200 rounded-2xl" />
            <div className="h-64 bg-gray-200 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="py-8 animate-fade-in">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center py-20">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">订单不存在</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-8 animate-fade-in">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-2 mb-6">
            <Link to="/orders" className="text-gray-500 hover:text-primary-600 transition-colors">
              我的订单
            </Link>
            <span className="text-gray-300">/</span>
            <span className="text-gray-900">订单详情</span>
          </div>

          <div className="bg-white rounded-2xl shadow-card overflow-hidden mb-6">
            <div className={cn(
              'p-6 text-white',
              isCancelled ? 'bg-gradient-to-r from-gray-500 to-gray-600' : 'bg-gradient-to-r from-primary-500 to-primary-600'
            )}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-primary-100 text-sm">订单状态</p>
                  <p className="text-2xl font-bold mt-1">
                    {formatOrderStatus(order.status)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-primary-100 text-sm">订单号</p>
                  <p className="font-mono mt-1">{order.orderNo}</p>
                </div>
              </div>
            </div>

            <div className="p-6">
              <div className="flex items-center justify-between">
                {completedSteps.map((step, index) => (
                  <div key={step.status} className="flex-1 flex flex-col items-center relative">
                    {index < completedSteps.length - 1 && (
                      <div
                        className={cn(
                          'absolute top-4 left-1/2 w-full h-0.5',
                          step.done ? 'bg-primary-500' : 'bg-gray-200'
                        )}
                      />
                    )}
                    <div
                      className={cn(
                        'w-8 h-8 rounded-full flex items-center justify-center relative z-10',
                        step.done || step.current
                          ? 'bg-primary-500 text-white'
                          : 'bg-gray-200 text-gray-400',
                        isCancelled && 'bg-gray-400'
                      )}
                    >
                      {step.done ? (
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      ) : (
                        <span className="text-sm font-medium">{index + 1}</span>
                      )}
                    </div>
                    <p className={cn(
                      'text-sm mt-2',
                      step.done || step.current ? 'text-gray-900 font-medium' : 'text-gray-400',
                      isCancelled && 'text-gray-400'
                    )}>
                      {step.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-card p-6 mb-6">
            <h3 className="font-semibold text-gray-900 mb-4">租赁商品</h3>
            <div className="flex gap-4">
              <Link
                to={`/tool/${order.toolId}`}
                className="w-28 h-28 rounded-xl bg-gradient-to-br from-primary-100 to-primary-200 flex-shrink-0 flex items-center justify-center overflow-hidden"
              >
                {order.tool?.coverImage || order.tool?.imageUrl ? (
                  <img src={order.tool.coverImage || order.tool.imageUrl} alt="" className="w-full h-full object-cover" />
                ) : (
                  <Package className="w-12 h-12 text-primary-300" />
                )}
              </Link>
              <div className="flex-1 min-w-0">
                <Link
                  to={`/tool/${order.toolId}`}
                  className="text-lg font-medium text-gray-900 hover:text-primary-600 transition-colors line-clamp-1"
                >
                  {order.tool?.title || order.tool?.name || '工具'}
                </Link>
                <p className="text-primary-600 font-semibold mt-2">
                  {formatPrice(order.tool?.price || order.tool?.pricePerDay || 0, order.tool?.priceUnit || 'day')}
                </p>
                <div className="mt-3 flex flex-wrap gap-4 text-sm text-gray-500">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    <span>租期: {order.totalDays}天</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    <span>{formatDate(order.rentalStartDate || order.startDate, 'MM-DD')} ~ {formatDate(order.rentalEndDate || order.endDate, 'MM-DD')}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {order.pickupPhotos && order.pickupPhotos.length > 0 && (
            <div className="bg-white rounded-2xl shadow-card p-6 mb-6">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Camera className="w-5 h-5 text-primary-500" />
                借出照片
              </h3>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                {order.pickupPhotos.map((photo, index) => (
                  <div key={index} className="aspect-square rounded-lg overflow-hidden bg-gray-100">
                    <img src={photo} alt={`借出照片${index + 1}`} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {order.returnPhotos && order.returnPhotos.length > 0 && (
            <div className="bg-white rounded-2xl shadow-card p-6 mb-6">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Camera className="w-5 h-5 text-primary-500" />
                归还照片
              </h3>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                {order.returnPhotos.map((photo, index) => (
                  <div key={index} className="aspect-square rounded-lg overflow-hidden bg-gray-100">
                    <img src={photo} alt={`归还照片${index + 1}`} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {(order.status === 'returned' || order.status === 'completed') && (
            <div className="bg-white rounded-2xl shadow-card p-6 mb-6">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary-500" />
                押金处理
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">押金金额</span>
                  <span className="text-gray-900">¥{order.deposit.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">退还状态</span>
                  <span className={cn(
                    'font-medium',
                    order.depositRefunded ? 'text-green-600' : 'text-yellow-600'
                  )}>
                    {order.depositRefunded ? '已退还' : '待处理'}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">退还金额</span>
                  <span className="text-gray-900">¥{(order.depositRefundAmount ?? order.deposit).toFixed(2)}</span>
                </div>
                {order.damageDescription && (
                  <div className="pt-3 border-t border-gray-100">
                    <p className="text-sm text-gray-500 mb-1">损坏说明</p>
                    <p className="text-sm text-gray-900">{order.damageDescription}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="bg-white rounded-2xl shadow-card p-6">
              <h3 className="font-semibold text-gray-900 mb-4">卖家信息</h3>
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center">
                  <User className="w-6 h-6 text-primary-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">
                    {order.tool?.owner?.nickname || order.tool?.owner?.username || '工具主人'}
                  </p>
                  <p className="text-sm text-gray-500">信用分: {order.tool?.owner?.creditScore || '--'}</p>
                </div>
              </div>
              <button className="w-full py-2.5 border border-primary-500 text-primary-600 hover:bg-primary-50 rounded-xl transition-colors flex items-center justify-center gap-2">
                <MessageCircle className="w-4 h-4" />
                联系卖家
              </button>
            </div>

            <div className="bg-white rounded-2xl shadow-card p-6">
              <h3 className="font-semibold text-gray-900 mb-4">收货/交货方式</h3>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-primary-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">交货地址</p>
                    <p className="text-sm text-gray-600 mt-1">
                      {order.deliveryAddress || order.address || '同城自提'}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Shield className="w-5 h-5 text-primary-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">保障服务</p>
                    <p className="text-sm text-gray-600 mt-1">平台担保交易，安全可靠</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-card p-6 mb-6">
            <h3 className="font-semibold text-gray-900 mb-4">订单费用</h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">租金 ({order.totalDays}天)</span>
                <span className="text-gray-900">¥{(order.totalAmount || order.totalPrice).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">押金</span>
                <span className="text-gray-900">¥{order.deposit.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">服务费</span>
                <span className="text-gray-900">¥0.00</span>
              </div>
              <div className="border-t border-gray-100 pt-3 flex justify-between">
                <span className="font-medium text-gray-900">实付金额</span>
                <span className="text-xl font-bold text-primary-600">
                  ¥{((order.totalAmount || order.totalPrice) + order.deposit).toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-card p-6 mb-6">
            <h3 className="font-semibold text-gray-900 mb-4">订单信息</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-500">下单时间</span>
                <p className="text-gray-900 mt-1">{formatDate(order.createdAt)}</p>
              </div>
              <div>
                <span className="text-gray-500">支付方式</span>
                <p className="text-gray-900 mt-1">
                  {order.paymentMethod === 'balance' ? '余额支付' : order.paymentMethod || '在线支付'}
                </p>
              </div>
              {(order.remark || order.notes) && (
                <div className="col-span-2">
                  <span className="text-gray-500">备注</span>
                  <p className="text-gray-900 mt-1">{order.remark || order.notes}</p>
                </div>
              )}
            </div>
          </div>

          <div className="flex gap-3 justify-end flex-wrap">
            {order.status === 'pending' && isBuyer && (
              <>
                <button
                  onClick={handleCancel}
                  className="px-6 py-3 border border-gray-200 text-gray-600 hover:bg-gray-50 font-medium rounded-xl transition-colors"
                >
                  取消订单
                </button>
                <button className="px-8 py-3 bg-primary-500 hover:bg-primary-600 text-white font-semibold rounded-xl transition-colors shadow-lg shadow-primary-500/20 flex items-center gap-2">
                  <CreditCard className="w-5 h-5" />
                  立即支付
                </button>
              </>
            )}

            {order.status === 'pending' && isOwner && (
              <>
                <button
                  onClick={handleReject}
                  className="px-6 py-3 border border-gray-200 text-gray-600 hover:bg-gray-50 font-medium rounded-xl transition-colors flex items-center gap-2"
                >
                  <XCircle className="w-5 h-5" />
                  拒绝订单
                </button>
                <button
                  onClick={handleConfirm}
                  className="px-8 py-3 bg-primary-500 hover:bg-primary-600 text-white font-semibold rounded-xl transition-colors shadow-lg shadow-primary-500/20 flex items-center gap-2"
                >
                  <CheckCircle className="w-5 h-5" />
                  确认订单
                </button>
              </>
            )}

            {order.status === 'confirmed' && isBuyer && (
              <>
                <button
                  onClick={handleCancel}
                  className="px-6 py-3 border border-gray-200 text-gray-600 hover:bg-gray-50 font-medium rounded-xl transition-colors"
                >
                  取消订单
                </button>
                <button
                  onClick={() => setShowPickupModal(true)}
                  className="px-8 py-3 bg-primary-500 hover:bg-primary-600 text-white font-semibold rounded-xl transition-colors shadow-lg shadow-primary-500/20 flex items-center gap-2"
                >
                  <Camera className="w-5 h-5" />
                  确认取件
                </button>
              </>
            )}

            {order.status === 'picked' && isOwner && (
              <button
                onClick={() => setShowReturnModal(true)}
                className="px-8 py-3 bg-primary-500 hover:bg-primary-600 text-white font-semibold rounded-xl transition-colors shadow-lg shadow-primary-500/20 flex items-center gap-2"
              >
                <CheckCircle className="w-5 h-5" />
                确认归还
              </button>
            )}

            {order.status === 'completed' && isBuyer && (
              <button className="px-6 py-3 bg-primary-500 hover:bg-primary-600 text-white font-medium rounded-xl transition-colors">
                评价订单
              </button>
            )}
          </div>
        </div>
      </div>

      {showPickupModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">确认取件</h3>
            <p className="text-sm text-gray-500 mb-4">请上传借出时的照片作为凭证</p>
            
            <div className="grid grid-cols-4 gap-3 mb-4">
              {pickupPhotos.map((photo, index) => (
                <div key={index} className="aspect-square rounded-lg overflow-hidden bg-gray-100">
                  <img src={photo} alt="" className="w-full h-full object-cover" />
                </div>
              ))}
              {pickupPhotos.length < 6 && (
                <button
                  onClick={addPickupPhoto}
                  className="aspect-square rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-400 hover:border-primary-500 hover:text-primary-500 transition-colors"
                >
                  <Camera className="w-6 h-6" />
                </button>
              )}
            </div>

            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowPickupModal(false)}
                className="px-4 py-2 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handlePickup}
                disabled={pickupPhotos.length === 0}
                className={cn(
                  'px-6 py-2 text-white rounded-lg transition-colors',
                  pickupPhotos.length > 0 ? 'bg-primary-500 hover:bg-primary-600' : 'bg-gray-300 cursor-not-allowed'
                )}
              >
                确认取件
              </button>
            </div>
          </div>
        </div>
      )}

      {showReturnModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">确认归还</h3>
            <p className="text-sm text-gray-500 mb-4">请上传归还时的照片作为凭证</p>
            
            <div className="grid grid-cols-4 gap-3 mb-4">
              {returnPhotos.map((photo, index) => (
                <div key={index} className="aspect-square rounded-lg overflow-hidden bg-gray-100">
                  <img src={photo} alt="" className="w-full h-full object-cover" />
                </div>
              ))}
              {returnPhotos.length < 6 && (
                <button
                  onClick={addReturnPhoto}
                  className="aspect-square rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-400 hover:border-primary-500 hover:text-primary-500 transition-colors"
                >
                  <Camera className="w-6 h-6" />
                </button>
              )}
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">工具状况</label>
              <div className="flex gap-3">
                <button
                  onClick={() => setToolCondition('good')}
                  className={cn(
                    'flex-1 py-3 px-4 rounded-lg border-2 transition-colors flex items-center justify-center gap-2',
                    toolCondition === 'good'
                      ? 'border-green-500 bg-green-50 text-green-700'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  )}
                >
                  <CheckCircle className="w-5 h-5" />
                  完好
                </button>
                <button
                  onClick={() => setToolCondition('damaged')}
                  className={cn(
                    'flex-1 py-3 px-4 rounded-lg border-2 transition-colors flex items-center justify-center gap-2',
                    toolCondition === 'damaged'
                      ? 'border-red-500 bg-red-50 text-red-700'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  )}
                >
                  <AlertTriangle className="w-5 h-5" />
                  损坏
                </button>
              </div>
            </div>

            {toolCondition === 'damaged' && (
              <>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">扣除押金金额</label>
                  <input
                    type="number"
                    value={refundAmount}
                    onChange={(e) => setRefundAmount(Number(e.target.value))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="请输入退还金额"
                  />
                  <p className="text-xs text-gray-500 mt-1">押金总额: ¥{order.deposit.toFixed(2)}</p>
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">损坏说明</label>
                  <textarea
                    value={damageDescription}
                    onChange={(e) => setDamageDescription(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    rows={3}
                    placeholder="请描述损坏情况"
                  />
                </div>
              </>
            )}

            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowReturnModal(false)}
                className="px-4 py-2 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleReturn}
                disabled={returnPhotos.length === 0}
                className={cn(
                  'px-6 py-2 text-white rounded-lg transition-colors',
                  returnPhotos.length > 0 ? 'bg-primary-500 hover:bg-primary-600' : 'bg-gray-300 cursor-not-allowed'
                )}
              >
                确认归还
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
