'use client';

import Link from 'next/link';
import { formatCurrency, parseJson } from '@/lib/utils';
import type { CartItem } from '@/components/layout/CartProvider';

type Props = {
  item: CartItem;
  onUpdateQuantity: (itemId: string, quantity: number) => void;
  onRemove: (itemId: string) => void;
};

/** 购物车单行商品——Client Component */
export function CartItemRow({ item, onUpdateQuantity, onRemove }: Props) {
  const images: string[] = parseJson(item.product.images, []);
  const imageUrl =
    images[0] || 'https://placehold.co/100x100/e2e8f0/94a3b8?text=暂无图片';

  return (
    <div className="flex gap-4 py-4 border-b border-gray-100">
      {/* 商品图片 */}
      <Link
        href={`/products/${item.product.slug}`}
        className="w-24 h-24 flex-shrink-0"
      >
        <img
          src={imageUrl}
          alt={item.product.name}
          className="w-full h-full object-cover rounded-lg"
        />
      </Link>

      {/* 商品信息 */}
      <div className="flex-1 min-w-0">
        <Link
          href={`/products/${item.product.slug}`}
          className="text-sm font-medium text-gray-900 hover:text-blue-600 line-clamp-1"
        >
          {item.product.name}
        </Link>
        <p className="text-sm font-bold text-red-600 mt-1">
          {formatCurrency(item.product.price)}
        </p>

        {/* 数量控制 */}
        <div className="flex items-center gap-2 mt-2">
          <button
            onClick={() =>
              onUpdateQuantity(item.id, item.quantity - 1)
            }
            disabled={item.quantity <= 1}
            className="w-7 h-7 rounded border border-gray-300 flex items-center justify-center text-gray-600 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            -
          </button>
          <span className="w-8 text-center text-sm">{item.quantity}</span>
          <button
            onClick={() =>
              onUpdateQuantity(item.id, item.quantity + 1)
            }
            disabled={item.quantity >= item.product.stock}
            className="w-7 h-7 rounded border border-gray-300 flex items-center justify-center text-gray-600 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            +
          </button>
        </div>
      </div>

      {/* 右侧：小计 + 删除 */}
      <div className="flex flex-col items-end justify-between">
        <span className="text-sm font-medium text-gray-900">
          {formatCurrency(item.product.price * item.quantity)}
        </span>
        <button
          onClick={() => onRemove(item.id)}
          className="text-xs text-gray-400 hover:text-red-600 transition-colors"
        >
          删除
        </button>
      </div>
    </div>
  );
}
