/** 订单状态标签 */
export function OrderStatusBadge({ status }: { status: string }) {
  const config: Record<string, { label: string; className: string }> = {
    PENDING: {
      label: '待支付',
      className: 'bg-yellow-50 text-yellow-700',
    },
    PAID: {
      label: '已支付',
      className: 'bg-blue-50 text-blue-700',
    },
    SHIPPED: {
      label: '已发货',
      className: 'bg-purple-50 text-purple-700',
    },
    DELIVERED: {
      label: '已送达',
      className: 'bg-green-50 text-green-700',
    },
    CANCELLED: {
      label: '已取消',
      className: 'bg-gray-50 text-gray-500',
    },
  };

  const { label, className } = config[status] || {
    label: status,
    className: 'bg-gray-50 text-gray-500',
  };

  return (
    <span
      className={`inline-block text-xs px-2 py-0.5 rounded-full font-medium ${className}`}
    >
      {label}
    </span>
  );
}
