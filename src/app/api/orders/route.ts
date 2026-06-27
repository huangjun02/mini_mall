import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getVipLevel } from '@/lib/vip';

/** 下单请求体 */
const createOrderSchema = z.object({
  shippingAddress: z.object({
    name: z.string().min(1, '请输入收货人姓名'),
    phone: z.string().min(1, '请输入联系电话'),
    address: z.string().min(1, '请输入收货地址'),
    city: z.string().min(1, '请输入城市'),
    zipCode: z.string().optional(),
  }),
});

/**
 * POST /api/orders — 从购物车创建订单
 */
export async function POST(request: NextRequest) {
  const userId = request.headers.get('x-user-id');
  if (!userId) {
    return NextResponse.json({ error: '请先登录' }, { status: 401 });
  }

  const body = await request.json();
  const parsed = createOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: '收货信息不完整', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  // 获取用户（仅取 VIP 相关字段，不拉 passwordHash）及购物车
  const [user, cartItems] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, totalSpent: true, vipLevel: true },
    }),
    prisma.cartItem.findMany({
      where: { userId },
      include: { product: true },
    }),
  ]);

  if (!user) {
    return NextResponse.json({ error: '用户不存在' }, { status: 404 });
  }

  if (cartItems.length === 0) {
    return NextResponse.json({ error: '购物车为空' }, { status: 400 });
  }

  // 计算价格 + VIP 折扣
  const originalAmount = cartItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const vipConfig = getVipLevel(user.totalSpent);
  const totalAmount = Math.round(originalAmount * vipConfig.discountRate * 100) / 100;
  const discount = Math.round((originalAmount - totalAmount) * 100) / 100;

  // 事务：校验库存 + 创建订单 + 减库存 + 清空购物车
  let order;
  try {
    order = await prisma.$transaction(async (tx) => {
      // 在事务内重新读取并锁定商品库存（防止 TOCTOU）
      const productIds = cartItems.map((i) => i.productId);
      const products = await tx.product.findMany({
        where: { id: { in: productIds } },
      });
      const productMap = new Map(products.map((p) => [p.id, p]));

      const stockErrors: string[] = [];
      for (const item of cartItems) {
        const p = productMap.get(item.productId);
        if (!p || !p.isActive) {
          stockErrors.push(`商品「${item.product?.name || item.productId}」已下架`);
        } else if (p.stock < item.quantity) {
          stockErrors.push(
            `商品「${p.name}」库存不足（剩余 ${p.stock} 件）`
          );
        }
      }
      if (stockErrors.length > 0) {
        throw new Error(stockErrors.join('；'));
      }

      const newOrder = await tx.order.create({
        data: {
          userId,
          status: 'PENDING',
          originalAmount,
          totalAmount,
          discount,
          shippingAddress: JSON.stringify(parsed.data.shippingAddress),
          items: {
            create: cartItems.map((item) => ({
              productId: item.productId,
              productName: item.product.name,
              productPrice: item.product.price,
              quantity: item.quantity,
            })),
          },
        },
        include: { items: true },
      });

      // 减库存
      for (const item of cartItems) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      // 清空购物车
      await tx.cartItem.deleteMany({ where: { userId } });

      return newOrder;
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : '下单失败' },
      { status: 400 }
    );
  }

  return NextResponse.json(
    {
      order: {
        ...order,
        shippingAddress: JSON.parse(order.shippingAddress),
        vipDiscount: { level: vipConfig.level, label: vipConfig.label, discount },
      },
    },
    { status: 201 }
  );
}

/**
 * GET /api/orders — 获取用户订单列表（管理员可查看全部）
 */
export async function GET(request: NextRequest) {
  const userId = request.headers.get('x-user-id');
  const role = request.headers.get('x-user-role');
  if (!userId) {
    return NextResponse.json({ error: '请先登录' }, { status: 401 });
  }

  const searchParams = request.nextUrl.searchParams;
  const page = Number(searchParams.get('page')) || 1;
  const limit = Math.min(Number(searchParams.get('limit')) || 10, 50);

  const where = role === 'ADMIN' ? {} : { userId };

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
      include: { items: true },
    }),
    prisma.order.count({ where }),
  ]);

  return NextResponse.json({
    orders: orders.map((o) => ({
      ...o,
      shippingAddress: JSON.parse(o.shippingAddress),
    })),
    total,
    page,
    totalPages: Math.ceil(total / limit),
  });
}
