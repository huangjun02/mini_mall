import { NextRequest, NextResponse } from 'next/server';
import { getProductById } from '@/lib/db/product';

/**
 * GET /api/products/[id]
 * 公开接口：根据 ID 获取商品详情（含分类信息）
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product || !product.isActive) {
    return NextResponse.json({ error: '商品未找到' }, { status: 404 });
  }

  return NextResponse.json({ product });
}
