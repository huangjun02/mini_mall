import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';

/** 更新数量请求体校验 */
const updateCartSchema = z.object({
  quantity: z.number().int().min(0, '数量不能为负数'),
});

/**
 * PUT /api/cart/[id] — 更新购物车商品数量
 * quantity 为 0 时删除该商品
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = request.headers.get('x-user-id');
  if (!userId) {
    return NextResponse.json({ error: '请先登录' }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();
  const parsed = updateCartSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: '输入数据无效', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  // 验证购物车项属于当前用户
  const cartItem = await prisma.cartItem.findUnique({
    where: { id },
    include: { product: true },
  });

  if (!cartItem || cartItem.userId !== userId) {
    return NextResponse.json(
      { error: '购物车商品未找到' },
      { status: 404 }
    );
  }

  const { quantity } = parsed.data;

  // quantity 为 0 → 删除
  if (quantity === 0) {
    await prisma.cartItem.delete({ where: { id } });
    return NextResponse.json({ success: true });
  }

  // 不超过库存
  const safeQty = Math.min(quantity, cartItem.product.stock);
  const updated = await prisma.cartItem.update({
    where: { id },
    data: { quantity: safeQty },
  });

  return NextResponse.json({
    item: { id: updated.id, quantity: updated.quantity },
  });
}

/**
 * DELETE /api/cart/[id] — 从购物车移除商品
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = request.headers.get('x-user-id');
  if (!userId) {
    return NextResponse.json({ error: '请先登录' }, { status: 401 });
  }

  const { id } = await params;

  // 验证所有权
  const cartItem = await prisma.cartItem.findUnique({ where: { id } });
  if (!cartItem || cartItem.userId !== userId) {
    return NextResponse.json(
      { error: '购物车商品未找到' },
      { status: 404 }
    );
  }

  await prisma.cartItem.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
