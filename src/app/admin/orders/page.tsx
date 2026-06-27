'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';

type OrderItem = {
  id: string;
  userId: string;
  status: string;
  totalAmount: number;
  originalAmount: number;
  discount: number;
  shippingAddress: any;
  items: { id: string; productName: string; quantity: number }[];
  createdAt: string;
  user?: { name: string; email: string };
};

export default function AdminOrdersPage() {
  const [data, setData] = useState<{
    orders: OrderItem[];
    total: number;
    totalPages: number;
  }>({ orders: [], total: 0, totalPages: 0 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const res = await fetch(`/api/orders?page=${page}&limit=10`);
    const json = await res.json();
    setData(json);
    setLoading(false);
  }, [page]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleStatusChange = async (id: string, status: string) => {
    await fetch(`/api/orders/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    fetchData();
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">订单管理</h1>

      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 border-b">
            <tr>
              <th className="text-left p-3 font-semibold text-gray-900">订单 ID</th>
              <th className="text-left p-3 font-semibold text-gray-900">用户</th>
              <th className="text-right p-3 font-semibold text-gray-900">金额</th>
              <th className="text-center p-3 font-semibold text-gray-900">状态</th>
              <th className="text-left p-3 font-semibold text-gray-900">时间</th>
              <th className="text-right p-3 font-semibold text-gray-900">操作</th>
            </tr>
          </thead>
          <tbody>
            {data.orders.map((order) => (
              <tr key={order.id} className="border-b hover:bg-blue-50">
                <td className="p-3 font-mono text-xs text-gray-700">
                  {order.id.slice(-8)}
                </td>
                <td className="p-3 font-medium text-gray-900">{order.user?.name || '-'}</td>
                <td className="p-3 text-right text-gray-900 font-medium">
                  ¥{order.totalAmount}
                  {order.discount > 0 && (
                    <span className="text-xs text-amber-600 ml-1">
                      (省{order.discount})
                    </span>
                  )}
                </td>
                <td className="p-3 text-center">
                  <select
                    value={order.status}
                    onChange={(e) =>
                      handleStatusChange(order.id, e.target.value)
                    }
                    className={`text-xs px-2 py-1 rounded border text-center font-medium ${
                      order.status === 'PENDING'
                        ? 'border-yellow-400 bg-yellow-100 text-yellow-800'
                        : order.status === 'PAID'
                          ? 'border-blue-400 bg-blue-100 text-blue-800'
                          : order.status === 'SHIPPED'
                            ? 'border-purple-400 bg-purple-100 text-purple-800'
                            : order.status === 'DELIVERED'
                              ? 'border-green-400 bg-green-100 text-green-800'
                              : 'border-gray-400 bg-gray-200 text-gray-800'
                    }`}
                  >
                    <option value="PENDING">待支付</option>
                    <option value="PAID">已支付</option>
                    <option value="SHIPPED">已发货</option>
                    <option value="DELIVERED">已送达</option>
                    <option value="CANCELLED">已取消</option>
                  </select>
                </td>
                <td className="p-3 text-gray-600">
                  {new Date(order.createdAt).toLocaleDateString('zh-CN')}
                </td>
                <td className="p-3 text-right">
                  <Link
                    href={`/orders/${order.id}`}
                    className="text-blue-600 hover:text-blue-800"
                  >
                    查看
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {data.totalPages > 1 && (
        <div className="flex gap-2 mt-4 justify-center">
          {Array.from({ length: data.totalPages }, (_, i) => (
            <button
              key={i}
              onClick={() => setPage(i + 1)}
              className={`px-3 py-1 rounded text-sm ${
                page === i + 1
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 hover:bg-gray-200'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}

      {loading && (
        <div className="text-center py-4 text-sm text-gray-500">加载中...</div>
      )}
    </div>
  );
}
