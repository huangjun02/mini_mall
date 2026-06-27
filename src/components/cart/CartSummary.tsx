import { formatCurrency } from '@/lib/utils';

type Props = {
  totalPrice: number;
  itemCount: number;
};

/** 购物车汇总——展示总价和结账入口 */
export function CartSummary({ totalPrice, itemCount }: Props) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
      <h3 className="text-sm font-medium text-gray-900">订单摘要</h3>

      <div className="space-y-2 text-sm">
        <div className="flex justify-between text-gray-600">
          <span>商品数量</span>
          <span>{itemCount} 件</span>
        </div>
        <div className="flex justify-between text-gray-600">
          <span>运费</span>
          <span className="text-green-600">免运费</span>
        </div>
        <hr className="border-gray-100" />
        <div className="flex justify-between text-base font-bold">
          <span>合计</span>
          <span className="text-red-600">{formatCurrency(totalPrice)}</span>
        </div>
      </div>

      <a
        href="/checkout"
        className="block w-full text-center py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
      >
        去结算
      </a>
    </div>
  );
}
