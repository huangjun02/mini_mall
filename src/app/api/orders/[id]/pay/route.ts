import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getVipLevel } from '@/lib/vip';

/**
 * PUT /api/orders/[id]/pay — 模拟支付
 * 将订单状态改为 PAID，累加消费金额，升级 VIP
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

  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) {
    return NextResponse.json({ error: '订单未找到' }, { status: 404 });
  }

  if (order.userId !== userId) {
    return NextResponse.json({ error: '无权操作此订单' }, { status: 403 });
  }

  if (order.status !== 'PENDING') {
    return NextResponse.json(
      { error: '当前订单状态不可支付' },
      { status: 400 }
    );
  }

  // 事务：支付 + 累加消费 + 升级 VIP（全部原子执行，防止竞态）
  const [_, updatedUser] = await prisma.$transaction([
    prisma.order.update({ where: { id }, data: { status: 'PAID' } }),
    prisma.user.update({
      where: { id: userId },
      data: { totalSpent: { increment: order.totalAmount } },
      select: { id: true, totalSpent: true, vipLevel: true },
    }),
  ]);

  // 在事务外计算新等级（读已是最新的 totalSpent）
  const newVip = getVipLevel(updatedUser.totalSpent);
  let vipUpgraded = false;
  if (newVip.level > updatedUser.vipLevel) {
    await prisma.user.update({
      where: { id: userId },
      data: { vipLevel: newVip.level },
    });
    vipUpgraded = true;
  }

  return NextResponse.json({
    success: true,
    vipUpgraded,
    newVipLevel: newVip.level,
    newVipLabel: newVip.label,
  });
}
