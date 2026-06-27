import { prisma } from '@/lib/prisma';

export default async function AdminDashboardPage() {
  const [productCount, orderCount, userCount, revenue] = await Promise.all([
    prisma.product.count(),
    prisma.order.count(),
    prisma.user.count(),
    prisma.order.aggregate({
      _sum: { totalAmount: true },
      where: { status: 'PAID' },
    }),
  ]);

  const recentOrders = await prisma.order.findMany({
    orderBy: { createdAt: 'desc' },
    take: 5,
    include: { user: { select: { name: true } } },
  });

  const stats = [
    { label: '商品总数', value: productCount, color: 'text-blue-600' },
    { label: '订单总数', value: orderCount, color: 'text-green-600' },
    { label: '用户总数', value: userCount, color: 'text-purple-600' },
    {
      label: '已支付收入',
      value: `¥${(revenue._sum.totalAmount || 0).toLocaleString()}`,
      color: 'text-red-600',
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">仪表盘</h1>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((s) => (
          <div
            key={s.label}
            className="bg-white border border-gray-200 rounded-lg p-4"
          >
            <p className="text-sm text-gray-600">{s.label}</p>
            <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* 最近订单 */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h2 className="text-sm font-medium text-gray-900 mb-4">最近订单</h2>
        {recentOrders.length === 0 ? (
          <p className="text-sm text-gray-500">暂无订单</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-gray-600">
                <th className="text-left py-2 font-medium">用户</th>
                <th className="text-left py-2 font-medium">金额</th>
                <th className="text-left py-2 font-medium">状态</th>
                <th className="text-left py-2 font-medium">时间</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((o) => (
                <tr key={o.id} className="border-b border-gray-50">
                  <td className="py-2">{o.user?.name || '-'}</td>
                  <td className="py-2">¥{o.totalAmount}</td>
                  <td className="py-2">
                    <StatusBadge status={o.status} />
                  </td>
                  <td className="py-2 text-gray-600">
                    {new Date(o.createdAt).toLocaleDateString('zh-CN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; cls: string }> = {
    PENDING: { label: '待支付', cls: 'bg-yellow-100 text-yellow-800' },
    PAID: { label: '已支付', cls: 'bg-blue-100 text-blue-800' },
    SHIPPED: { label: '已发货', cls: 'bg-purple-100 text-purple-800' },
    DELIVERED: { label: '已送达', cls: 'bg-green-100 text-green-800' },
    CANCELLED: { label: '已取消', cls: 'bg-gray-200 text-gray-800' },
  };
  const { label, cls } = map[status] || { label: status, cls: '' };
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full ${cls}`}>{label}</span>
  );
}
