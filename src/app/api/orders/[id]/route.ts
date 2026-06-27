import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

/**
 * GET /api/orders/[id] — 订单详情
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = request.headers.get('x-user-id');
  const role = request.headers.get('x-user-role');
  if (!userId) {
    return NextResponse.json({ error: '请先登录' }, { status: 401 });
  }

  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true },
  });

  if (!order) {
    return NextResponse.json({ error: '订单未找到' }, { status: 404 });
  }

  // 非管理员只能看自己的订单
  if (role !== 'ADMIN' && order.userId !== userId) {
    return NextResponse.json({ error: '无权查看此订单' }, { status: 403 });
  }

  return NextResponse.json({
    order: { ...order, shippingAddress: JSON.parse(order.shippingAddress) },
  });
}

/**
 * PUT /api/orders/[id] — 更新订单状态（管理员）
 */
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
  const status = body.status;

  const validStatuses = ['PENDING', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
  if (!validStatuses.includes(status)) {
    return NextResponse.json(
      { error: `无效状态，可选值：${validStatuses.join(', ')}` },
      { status: 400 }
    );
  }

  const order = await prisma.order.findUnique({ where: { id }, include: { items: true } });
  if (!order) {
    return NextResponse.json({ error: '订单未找到' }, { status: 404 });
  }

  // 取消订单时恢复库存
  if (status === 'CANCELLED' && order.status !== 'CANCELLED') {
    await prisma.$transaction(async (tx) => {
      for (const item of order.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        });
      }
      await tx.order.update({ where: { id }, data: { status } });
    });
  } else {
    await prisma.order.update({ where: { id }, data: { status } });
  }

  return NextResponse.json({ success: true });
}
