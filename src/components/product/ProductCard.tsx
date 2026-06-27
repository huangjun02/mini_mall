import Link from 'next/link';
import { formatCurrency, parseJson } from '@/lib/utils';

/** 商品卡片所需的最少字段 */
type ProductCardData = {
  id: string;
  name: string;
  slug: string;
  price: number;
  stock: number;
  images: string;
  category?: { id: string; name: string; slug: string } | null;
};

/** 商品卡片——Server Component */
export function ProductCard({ product }: { product: ProductCardData }) {
  const images: string[] = parseJson(product.images, []);
  const imageUrl =
    images[0] || 'https://placehold.co/400x400/e2e8f0/94a3b8?text=暂无图片';

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group block bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
    >
      {/* 商品图片 */}
      <div className="aspect-square bg-gray-100 overflow-hidden">
        <img
          src={imageUrl}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </div>

      {/* 商品信息 */}
      <div className="p-4">
        {product.category && (
          <span className="text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
            {product.category.name}
          </span>
        )}
        <h3 className="mt-2 text-sm font-medium text-gray-900 line-clamp-2">
          {product.name}
        </h3>
        <div className="mt-2 flex items-center justify-between">
          <span className="text-lg font-bold text-red-600">
            {formatCurrency(product.price)}
          </span>
          {product.stock > 0 ? (
            <span className="text-xs text-gray-500">库存 {product.stock}</span>
          ) : (
            <span className="text-xs text-red-500">缺货</span>
          )}
        </div>
      </div>
    </Link>
  );
}
