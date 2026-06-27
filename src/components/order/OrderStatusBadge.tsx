/** 订单状态标签 */
export function OrderStatusBadge({ status }: { status: string }) {
  const config: Record<string, { label: string; className: string }> = {
    PENDING: {
      label: '待支付',
      className: 'bg-yellow-100 text-yellow-800',
    },
    PAID: {
      label: '已支付',
      className: 'bg-blue-100 text-blue-800',
    },
    SHIPPED: {
      label: '已发货',
      className: 'bg-purple-100 text-purple-800',
    },
    DELIVERED: {
      label: '已送达',
      className: 'bg-green-100 text-green-800',
    },
    CANCELLED: {
      label: '已取消',
      className: 'bg-gray-200 text-gray-700',
    },
  };

  const { label, className } = config[status] || {
    label: status,
    className: 'bg-gray-100 text-gray-700',
  };

  return (
    <span
      className={`inline-block text-xs px-2 py-0.5 rounded-full font-medium ${className}`}
    >
      {label}
    </span>
  );
}
