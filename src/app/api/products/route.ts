import { NextRequest, NextResponse } from 'next/server';
import { getProducts } from '@/lib/db/product';
import { paginationSchema } from '@/lib/validations';

/**
 * GET /api/products
 * 公开接口：分页获取商品列表，支持搜索和分类筛选
 * 查询参数：page, limit, search, category, sort
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;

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
  const category = searchParams.get('category') || undefined;
  const sort = searchParams.get('sort') || 'newest';

  const result = await getProducts({ ...queryResult.data, search, category, sort });
  return NextResponse.json(result);
}
