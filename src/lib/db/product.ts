import { prisma } from '@/lib/prisma';
import type { Prisma } from '@/generated/prisma/client';

/** 商品列表项（含分类名） */
export type ProductWithCategory = Prisma.ProductGetPayload<{
  include: { category: { select: { id: true; name: true; slug: true } } };
}>;

/** 分页查询商品列表 */
export async function getProducts(params: {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  sort?: string;
}) {
  const { page = 1, limit = 9, search, category, sort } = params;

  const where: Prisma.ProductWhereInput = { isActive: true };

  if (search) {
    where.name = { contains: search };
  }
  if (category) {
    where.category = { slug: category };
  }

  let orderBy: Prisma.ProductOrderByWithRelationInput;
  switch (sort) {
    case 'price_asc':
      orderBy = { price: 'asc' };
      break;
    case 'price_desc':
      orderBy = { price: 'desc' };
      break;
    default:
      orderBy = { createdAt: 'desc' };
  }

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
      include: {
        category: { select: { id: true, name: true, slug: true } },
      },
    }),
    prisma.product.count({ where }),
  ]);

  return { items, total, page, totalPages: Math.ceil(total / limit) };
}

/** 根据 slug 查询单个商品详情 */
export async function getProductBySlug(slug: string) {
  return prisma.product.findUnique({
    where: { slug },
    include: {
      category: { select: { id: true, name: true, slug: true } },
    },
  });
}

/** 根据 ID 查询单个商品 */
export async function getProductById(id: string) {
  return prisma.product.findUnique({
    where: { id },
    include: {
      category: { select: { id: true, name: true, slug: true } },
    },
  });
}
