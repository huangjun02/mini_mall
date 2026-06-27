import { NextResponse } from 'next/server';
import { getCategoriesWithCount } from '@/lib/db/category';

/**
 * GET /api/categories
 * 公开接口：获取所有分类列表（含每个分类下的商品数量）
 */
export async function GET() {
  const categories = await getCategoriesWithCount();
  return NextResponse.json({ categories });
}
