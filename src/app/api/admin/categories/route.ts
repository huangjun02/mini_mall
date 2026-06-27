import { NextRequest, NextResponse } from 'next/server';
import {
  getCategories,
  createCategory,
} from '@/lib/db/category';
import { categorySchema, paginationSchema } from '@/lib/validations';
import { slugify } from '@/lib/utils';

/** GET /api/admin/categories — 分页获取分类列表 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const query = paginationSchema.parse({
    page: searchParams.get('page'),
    limit: searchParams.get('limit'),
  });
  const search = searchParams.get('search') || undefined;

  const result = await getCategories({ ...query, search });
  return NextResponse.json(result);
}

/** POST /api/admin/categories — 创建新分类 */
export async function POST(request: NextRequest) {
  const role = request.headers.get('x-user-role');
  if (role !== 'ADMIN') {
    return NextResponse.json({ error: '无权限' }, { status: 403 });
  }

  const body = await request.json();
  const parsed = categorySchema.parse(body);

  // 如果未提供 slug，从 name 自动生成
  const slug = parsed.slug || slugify(parsed.name);

  const category = await createCategory({
    name: parsed.name,
    slug,
    description: parsed.description || undefined,
    imageUrl: parsed.imageUrl || undefined,
  });

  return NextResponse.json({ category }, { status: 201 });
}
