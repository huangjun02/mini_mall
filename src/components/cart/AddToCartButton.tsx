'use client';

import { useState } from 'react';
import { useCart } from '@/components/layout/CartProvider';

type AddToCartButtonProps = {
  productId: string;
  productName: string;
  productPrice: number;
  productStock: number;
  productImages: string;
  productSlug: string;
};

/** 加入购物车按钮——Client Component */
export function AddToCartButton({
  productId,
  productName,
  productPrice,
  productStock,
  productImages,
  productSlug,
}: AddToCartButtonProps) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const [error, setError] = useState('');

  const handleClick = async () => {
    setError('');
    try {
      await addItem({
        id: productId,
        name: productName,
        slug: productSlug,
        price: productPrice,
        stock: productStock,
        images: productImages,
        isActive: true,
      });
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    } catch {
      setError('加入购物车失败');
    }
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
    <div>
      <button
        onClick={handleClick}
        className={`w-full py-3 rounded-lg text-sm font-medium transition-all ${
          added
            ? 'bg-green-500 text-white'
            : 'bg-blue-600 text-white hover:bg-blue-700 active:scale-[0.98]'
        }`}
      >
        {added ? '✓ 已加入购物车' : '加入购物车'}
      </button>
      {error && (
        <p className="text-red-500 text-xs mt-1">{error}</p>
      )}
    </div>
  );
}
