import { getProducts } from '@/lib/db/product';
import { getCategoriesWithCount } from '@/lib/db/category';
import { ProductGrid } from '@/components/product/ProductGrid';
import { ProductSearch } from '@/components/product/ProductSearch';
import { Pagination } from '@/components/ui/Pagination';
import { Suspense } from 'react';

/** 首页类型 */
type HomePageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export const metadata = {
  title: 'Mini Mall - 微型电商',
  description: '精选好物，品质生活',
};

/** 产品列表区域（单独抽离以支持 Suspense） */
async function ProductListSection({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  const page = Number(searchParams.page) || 1;
  const search =
    typeof searchParams.search === 'string' ? searchParams.search : undefined;
  const category =
    typeof searchParams.category === 'string'
      ? searchParams.category
      : undefined;

  const result = await getProducts({ page, limit: 9, search, category });

  return (
    <>
      <ProductGrid products={result.items} />
      {result.totalPages > 1 && (
        <div className="mt-8">
          <Pagination
            currentPage={result.page}
            totalPages={result.totalPages}
          />
        </div>
      )}
    </>
  );
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const categories = await getCategoriesWithCount();

  const currentCategory =
    typeof params.category === 'string' ? params.category : undefined;
  const currentSearch =
    typeof params.search === 'string' ? params.search : undefined;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* 页头 */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Mini Mall</h1>
        <p className="mt-2 text-gray-500">精选好物，品质生活</p>
      </div>

      {/* 搜索和分类筛选 */}
      <div className="mb-8">
        <Suspense
          fallback={
            <div className="h-24 bg-gray-50 rounded-lg animate-pulse" />
          }
        >
          <ProductSearch
            categories={categories.map((c) => ({
              id: c.id,
              name: c.name,
              slug: c.slug,
              _count: { products: c._count.products },
            }))}
            currentCategory={currentCategory}
            currentSearch={currentSearch}
          />
        </Suspense>
      </div>

      {/* 商品列表 */}
      <Suspense
        fallback={
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 9 }).map((_, i) => (
              <div
                key={i}
                className="aspect-[3/4] bg-gray-100 rounded-lg animate-pulse"
              />
            ))}
          </div>
        }
        key={`${currentCategory || ''}-${currentSearch || ''}-${params.page || 1}`}
      >
        <ProductListSection searchParams={params} />
      </Suspense>
    </div>
  );
}
