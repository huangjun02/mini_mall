import { notFound } from 'next/navigation';
import { getProductBySlug } from '@/lib/db/product';
import { formatCurrency, parseJson } from '@/lib/utils';
import { AddToCartButton } from '@/components/cart/AddToCartButton';
import Link from 'next/link';

type ProductDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: ProductDetailPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: '商品未找到' };
  return {
    title: `${product.name} - Mini Mall`,
    description: product.description.slice(0, 160),
  };
}

export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product || !product.isActive) {
    notFound();
  }

  const images: string[] = parseJson(product.images, []);
  const mainImage =
    images[0] || 'https://placehold.co/600x600/e2e8f0/94a3b8?text=暂无图片';

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* 面包屑 */}
      <nav className="text-sm text-gray-500 mb-6">
        <Link href="/" className="hover:text-blue-600 transition-colors">
          首页
        </Link>
        <span className="mx-2">/</span>
        {product.category && (
          <>
            <Link
              href={`/?category=${product.category.slug}`}
              className="hover:text-blue-600 transition-colors"
            >
              {product.category.name}
            </Link>
            <span className="mx-2">/</span>
          </>
        )}
        <span className="text-gray-900">{product.name}</span>
      </nav>

      {/* 商品详情 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
        {/* 左侧：商品图片 */}
        <div className="space-y-4">
          <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
            <img
              src={mainImage}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
          {/* 缩略图 */}
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {images.map((url, i) => (
                <img
                  key={i}
                  src={url}
                  alt={`${product.name} ${i + 1}`}
                  className="w-20 h-20 object-cover rounded border border-gray-200 cursor-pointer hover:border-blue-500"
                />
              ))}
            </div>
          )}
        </div>

        {/* 右侧：商品信息 */}
        <div className="space-y-6">
          {product.category && (
            <span className="inline-block text-sm text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
              {product.category.name}
            </span>
          )}

          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">
            {product.name}
          </h1>

          {/* 价格 */}
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-red-600">
              {formatCurrency(product.price)}
            </span>
          </div>

          {/* 库存状态 */}
          <div className="flex items-center gap-2">
            {product.stock > 0 ? (
              <span className="text-sm text-green-600 bg-green-50 px-3 py-1 rounded-full">
                有货（库存 {product.stock} 件）
              </span>
            ) : (
              <span className="text-sm text-red-600 bg-red-50 px-3 py-1 rounded-full">
                暂时缺货
              </span>
            )}
          </div>

          {/* 描述 */}
          <div>
            <h2 className="text-sm font-medium text-gray-900 mb-2">
              商品描述
            </h2>
            <p className="text-gray-600 leading-relaxed whitespace-pre-line">
              {product.description}
            </p>
          </div>

          {/* 加入购物车按钮 */}
          <div className="pt-4">
            <AddToCartButton
              productId={product.id}
              productName={product.name}
              productPrice={product.price}
              productStock={product.stock}
              productImages={images[0] || ''}
              productSlug={product.slug}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
