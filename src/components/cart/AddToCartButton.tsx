'use client';

import { useState } from 'react';

type AddToCartButtonProps = {
  productId: string;
  productName: string;
  productPrice: number;
  productStock: number;
  productImages: string;
  productSlug: string;
};

/**
 * 加入购物车按钮——Client Component
 * 购物车系统未完成时，点击会弹出提示
 */
export function AddToCartButton({
  productName,
  productStock,
}: AddToCartButtonProps) {
  const [added, setAdded] = useState(false);

  const handleClick = () => {
    // TODO: 集成 CartProvider 后将调用购物车 API
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  if (productStock <= 0) {
    return (
      <button
        disabled
        className="w-full py-3 rounded-lg bg-gray-300 text-gray-500 text-sm font-medium cursor-not-allowed"
      >
        暂时缺货
      </button>
    );
  }

  return (
    <button
      onClick={handleClick}
      className={`w-full py-3 rounded-lg text-sm font-medium transition-all ${
        added
          ? 'bg-green-500 text-white'
          : 'bg-blue-600 text-white hover:bg-blue-700 active:scale-[0.98]'
      }`}
    >
      {added
        ? '✓ 已加入购物车'
        : `加入购物车 - ${productName}`}
    </button>
  );
}
