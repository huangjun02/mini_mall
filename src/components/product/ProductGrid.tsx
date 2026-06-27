import { ProductCard } from './ProductCard';

/** 商品网格——Server Component */
export function ProductGrid({
  products,
}: {
  products: {
    id: string;
    name: string;
    slug: string;
    price: number;
    stock: number;
    images: string;
    category?: { id: string; name: string; slug: string } | null;
  }[];
}) {
  if (products.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-500 text-lg">暂无商品</p>
        <p className="text-gray-500 text-sm mt-2">换个搜索词试试</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
