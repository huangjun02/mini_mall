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
  const parsed = categorySchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: '输入数据无效', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  // 如果更新了 name 而未提供 slug，自动重新生成
  const updateData: Record<string, unknown> = {};
  if (parsed.data.name !== undefined) updateData.name = parsed.data.name;
  if (parsed.data.description !== undefined)
    updateData.description = parsed.data.description || null;
  if (parsed.data.imageUrl !== undefined)
    updateData.imageUrl = parsed.data.imageUrl || null;
  if (parsed.data.slug !== undefined) {
    updateData.slug = parsed.data.slug;
  } else if (parsed.data.name !== undefined) {
    updateData.slug = slugify(parsed.data.name);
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
