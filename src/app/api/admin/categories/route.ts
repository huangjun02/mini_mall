import { NextRequest, NextResponse } from 'next/server';
import {
  getCategories,
  createCategory,
} from '@/lib/db/category';
import { categorySchema, paginationSchema } from '@/lib/validations';
import { slugify } from '@/lib/utils';

/** GET /api/admin/categories — 分页获取分类列表 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const queryResult = paginationSchema.safeParse({
    page: searchParams.get('page') || undefined,
    limit: searchParams.get('limit') || undefined,
  });

  if (!queryResult.success) {
    return NextResponse.json(
      { error: '分页参数无效', details: queryResult.error.flatten() },
      { status: 400 }
    );
  }

  const search = searchParams.get('search') || undefined;

  const result = await getCategories({ ...queryResult.data, search });
  return NextResponse.json(result);
}

/** POST /api/admin/categories — 创建新分类 */
export async function POST(request: NextRequest) {
  const role = request.headers.get('x-user-role');
  if (role !== 'ADMIN') {
    return NextResponse.json({ error: '无权限' }, { status: 403 });
  }

  const body = await request.json();
  const parsed = categorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: '输入数据无效', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  // 如果未提供 slug，从 name 自动生成
  const slug = parsed.data.slug || slugify(parsed.data.name);

  const category = await createCategory({
    name: parsed.data.name,
    slug,
    description: parsed.data.description || undefined,
    imageUrl: parsed.data.imageUrl || undefined,
  });

  return NextResponse.json({ category }, { status: 201 });
}
