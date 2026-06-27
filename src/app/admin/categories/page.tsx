import { prisma } from '@/lib/prisma';
import { CategoryTable } from './CategoryTable';

export const metadata = {
  title: '分类管理 - Mini Mall 后台',
};

export default async function AdminCategoriesPage() {
  const [items, total] = await Promise.all([
    prisma.category.findMany({
      orderBy: { name: 'asc' },
      take: 12,
      include: { _count: { select: { products: true } } },
    }),
    prisma.category.count(),
  ]);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">分类管理</h1>
      <CategoryTable
        initialData={{
          items,
          total,
          page: 1,
          totalPages: Math.ceil(total / 12),
        }}
      />
    </div>
  );
}
