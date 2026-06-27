import { prisma } from '@/lib/prisma';
import type { Prisma } from '@/generated/prisma/client';

/** 分类及其商品数量 */
export type CategoryWithCount = Prisma.CategoryGetPayload<{
  include: { _count: { select: { products: true } } };
}>;

/** 分页查询分类列表 */
export async function getCategories(params: {
  page?: number;
  limit?: number;
  search?: string;
}) {
  const { page = 1, limit = 12, search } = params;

  const where: Prisma.CategoryWhereInput = {};
  if (search) {
    where.name = { contains: search };
  }

  const [items, total] = await Promise.all([
    prisma.category.findMany({
      where,
      orderBy: { name: 'asc' },
      skip: (page - 1) * limit,
      take: limit,
      include: { _count: { select: { products: true } } },
    }),
    prisma.category.count({ where }),
  ]);

  return { items, total, page, totalPages: Math.ceil(total / limit) };
}

/** 根据 ID 查询单个分类 */
export async function getCategoryById(id: string) {
  return prisma.category.findUnique({
    where: { id },
    include: { _count: { select: { products: true } } },
  });
}

/** 创建分类 */
export async function createCategory(data: {
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
}) {
  return prisma.category.create({ data });
}

/** 更新分类 */
export async function updateCategory(
  id: string,
  data: {
    name?: string;
    slug?: string;
    description?: string;
    imageUrl?: string;
  }
) {
  return prisma.category.update({ where: { id }, data });
}

/** 删除分类——前置条件：调用方先检查是否有关联商品 */
export async function deleteCategory(id: string) {
  return prisma.category.delete({ where: { id } });
}

/** 获取所有分类（含商品数量）——供公开页面使用 */
export async function getCategoriesWithCount() {
  return prisma.category.findMany({
    orderBy: { name: 'asc' },
    include: { _count: { select: { products: true } } },
  });
}
