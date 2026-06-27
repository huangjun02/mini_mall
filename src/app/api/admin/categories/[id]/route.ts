import { NextRequest, NextResponse } from 'next/server';
import {
  getCategoryById,
  updateCategory,
  deleteCategory,
} from '@/lib/db/category';
import { categorySchema } from '@/lib/validations';
import { slugify } from '@/lib/utils';
import { prisma } from '@/lib/prisma';

/** GET /api/admin/categories/[id] — 获取单个分类详情 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const category = await getCategoryById(id);

  if (!category) {
    return NextResponse.json({ error: '分类未找到' }, { status: 404 });
  }

  return NextResponse.json({ category });
}

/** PUT /api/admin/categories/[id] — 更新分类 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const role = request.headers.get('x-user-role');
  if (role !== 'ADMIN') {
    return NextResponse.json({ error: '无权限' }, { status: 403 });
  }

  const { id } = await params;
  const body = await request.json();
  const parsed = categorySchema.partial().parse(body);

  // 如果更新了 name 而未提供 slug，自动重新生成
  const updateData: Record<string, unknown> = {};
  if (parsed.name !== undefined) updateData.name = parsed.name;
  if (parsed.description !== undefined)
    updateData.description = parsed.description || null;
  if (parsed.imageUrl !== undefined)
    updateData.imageUrl = parsed.imageUrl || null;
  if (parsed.slug !== undefined) {
    updateData.slug = parsed.slug;
  } else if (parsed.name !== undefined) {
    updateData.slug = slugify(parsed.name);
  }

  const category = await updateCategory(id, updateData);

  return NextResponse.json({ category });
}

/** DELETE /api/admin/categories/[id] — 删除分类 */
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const role = _request.headers.get('x-user-role');
  if (role !== 'ADMIN') {
    return NextResponse.json({ error: '无权限' }, { status: 403 });
  }

  const { id } = await params;

  // 删除前检查是否有关联商品
  const category = await prisma.category.findUnique({
    where: { id },
    include: { _count: { select: { products: true } } },
  });

  if (!category) {
    return NextResponse.json({ error: '分类未找到' }, { status: 404 });
  }

  if (category._count.products > 0) {
    return NextResponse.json(
      { error: `该分类下有 ${category._count.products} 个商品，无法删除` },
      { status: 400 }
    );
  }

  await deleteCategory(id);

  return NextResponse.json({ success: true });
}
