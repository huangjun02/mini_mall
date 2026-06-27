import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { hashPassword } from '@/lib/auth';

const updateUserSchema = z.object({
  email: z.string().email().optional(),
  name: z.string().min(1).optional(),
  password: z.string().min(6).optional(),
  role: z.enum(['USER', 'ADMIN']).optional(),
  vipLevel: z.number().int().min(0).optional(),
});

/**
 * GET /api/admin/users/[id] — 获取用户详情
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const role = request.headers.get('x-user-role');
  if (role !== 'ADMIN') {
    return NextResponse.json({ error: '无权限' }, { status: 403 });
  }

  const { id } = await params;
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      vipLevel: true,
      totalSpent: true,
      createdAt: true,
      orders: {
        orderBy: { createdAt: 'desc' },
        take: 10,
        select: { id: true, totalAmount: true, status: true, createdAt: true },
      },
    },
  });

  if (!user) {
    return NextResponse.json({ error: '用户未找到' }, { status: 404 });
  }

  return NextResponse.json({ user });
}

/**
 * PUT /api/admin/users/[id] — 更新用户信息
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const adminRole = request.headers.get('x-user-role');
  if (adminRole !== 'ADMIN') {
    return NextResponse.json({ error: '无权限' }, { status: 403 });
  }

  const { id } = await params;
  const body = await request.json();
  const parsed = updateUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: '输入数据无效', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  // 准备更新数据，处理密码哈希
  const updateData: Record<string, unknown> = { ...parsed.data };
  if (parsed.data.password) {
    updateData.passwordHash = await hashPassword(parsed.data.password);
    delete updateData.password;
  }
  delete updateData.email; // 邮箱单独处理（需查重）

  // 如果要修改邮箱，检查是否已存在
  if (parsed.data.email) {
    const duplicate = await prisma.user.findFirst({
      where: { email: parsed.data.email, id: { not: id } },
    });
    if (duplicate) {
      return NextResponse.json({ error: '该邮箱已被其他用户使用' }, { status: 409 });
    }
    updateData.email = parsed.data.email;
  }

  const user = await prisma.user.update({
    where: { id },
    data: updateData,
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      vipLevel: true,
      totalSpent: true,
    },
  });

  return NextResponse.json({ user });
}

/**
 * DELETE /api/admin/users/[id] — 删除用户
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const adminRole = request.headers.get('x-user-role');
  if (adminRole !== 'ADMIN') {
    return NextResponse.json({ error: '无权限' }, { status: 403 });
  }

  const { id } = await params;

  // 检查用户是否有未完成的订单
  const orderCount = await prisma.order.count({
    where: { userId: id },
  });
  if (orderCount > 0) {
    return NextResponse.json(
      { error: `该用户有 ${orderCount} 个订单记录，无法删除` },
      { status: 400 }
    );
  }

  // 清除购物车
  await prisma.cartItem.deleteMany({ where: { userId: id } });

  await prisma.user.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
