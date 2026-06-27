'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { formatCurrency, parseJson } from '@/lib/utils';
import { OrderStatusBadge } from '@/components/order/OrderStatusBadge';

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [payResult, setPayResult] = useState('');

  useEffect(() => {
    fetch(`/api/orders/${params.id}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.order) setOrder(data.order);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [params.id]);

  /** 模拟支付 */
  const handlePay = async () => {
    setPaying(true);
    setPayResult('');
    const res = await fetch(`/api/orders/${params.id}/pay`, { method: 'PUT' });
    const data = await res.json();

    if (res.ok) {
      const msg = data.vipUpgraded
        ? `支付成功！🎉 恭喜升级为 ${data.newVipLabel}！`
        : '支付成功！';
      setPayResult(msg);
      // 刷新订单状态
      setOrder((prev: any) => ({ ...prev, status: 'PAID' }));
    } else {
      setPayResult(data.error || '支付失败');
    }
    setPaying(false);
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="h-64 bg-gray-50 rounded-lg animate-pulse" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <p className="text-gray-400 text-lg">订单未找到</p>
      </div>
    );
  }

  const address = typeof order.shippingAddress === 'string'
    ? parseJson(order.shippingAddress, { name: '', phone: '', address: '', city: '' })
    : order.shippingAddress;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <Link href="/orders" className="text-sm text-gray-500 hover:text-blue-600">
        &larr; 返回订单列表
      </Link>

      <h1 className="text-2xl font-bold text-gray-900 mt-4 mb-6">订单详情</h1>

      <div className="space-y-6">
        {/* 订单状态 */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm text-gray-500">订单状态</span>
            <OrderStatusBadge status={order.status} />
          </div>
          <div className="text-xs text-gray-400">
            订单号：{order.id}
          </div>
          <div className="text-xs text-gray-400 mt-1">
            下单时间：{new Date(order.createdAt).toLocaleString('zh-CN')}
          </div>

          {/* 支付按钮 */}
          {order.status === 'PENDING' && (
            <div className="mt-4">
              <button
                onClick={handlePay}
                disabled={paying}
                className="w-full py-2.5 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 disabled:opacity-50"
              >
                {paying ? '支付中...' : '确认支付'}
              </button>
              {payResult && (
                <p className={`text-sm mt-2 text-center ${
                  payResult.includes('失败') ? 'text-red-600' : 'text-green-600'
                }`}>
                  {payResult}
                </p>
              )}
            </div>
          )}
        </div>

        {/* 商品列表 */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h2 className="text-sm font-medium text-gray-900 mb-4">商品清单</h2>
          <div className="space-y-3">
            {order.items?.map((item: any) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span className="text-gray-600">
                  {item.productName} × {item.quantity}
                </span>
                <span className="text-gray-900">
                  {formatCurrency(item.productPrice * item.quantity)}
                </span>
              </div>
            ))}
          </div>
          <hr className="my-3 border-gray-100" />
          <div className="space-y-1 text-sm">
            {order.discount > 0 && (
              <>
                <div className="flex justify-between text-gray-400 line-through">
                  <span>原价</span>
                  <span>{formatCurrency(order.originalAmount)}</span>
                </div>
                <div className="flex justify-between text-amber-600">
                  <span>VIP 折扣</span>
                  <span>-{formatCurrency(order.discount)}</span>
                </div>
              </>
            )}
            <div className="flex justify-between text-base font-bold">
              <span>实付</span>
              <span className="text-red-600">{formatCurrency(order.totalAmount)}</span>
            </div>
          </div>
        </div>

        {/* 收货信息 */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h2 className="text-sm font-medium text-gray-900 mb-2">收货信息</h2>
          <p className="text-sm text-gray-600">
            {address.name} &middot; {address.phone}
          </p>
          <p className="text-sm text-gray-600 mt-1">
            {address.city} {address.address}
          </p>
        </div>
      </div>
    </div>
  );
}
