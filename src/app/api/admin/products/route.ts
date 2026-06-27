import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { slugify } from '@/lib/utils';

const productSchema = z.object({
  name: z.string().min(1, '商品名称不能为空'),
  description: z.string().optional(),
  price: z.number().positive('价格必须大于 0'),
  stock: z.number().int().min(0, '库存不能为负'),
  images: z.string().optional(),
  isActive: z.boolean().optional(),
  categoryId: z.string().optional().nullable(),
});

/** POST /api/admin/products — 创建商品 */
export async function POST(request: NextRequest) {
  const role = request.headers.get('x-user-role');
  if (role !== 'ADMIN') {
    return NextResponse.json({ error: '无权限' }, { status: 403 });
  }

  const body = await request.json();
  const parsed = productSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: '输入数据无效', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { name, description, price, stock, images, isActive, categoryId } =
    parsed.data;

  const slug = slugify(name);

  const product = await prisma.product.create({
    data: {
      name,
      slug,
      description: description || '',
      price,
      stock,
      images: images || '[]',
      isActive: isActive ?? true,
      categoryId: categoryId || null,
    },
  });

  return NextResponse.json({ product }, { status: 201 });
}
