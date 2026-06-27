import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';

/** 加购请求体校验 */
const addToCartSchema = z.object({
  productId: z.string().min(1, '商品ID不能为空'),
  quantity: z.number().int().positive('数量必须大于0').default(1),
});

/** 购物车商品输出 */
type CartItemOutput = {
  id: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    stock: number;
    images: string;
    isActive: boolean;
  };
};

/**
 * GET /api/cart — 获取当前用户的购物车
 */
export async function GET(request: NextRequest) {
  const userId = request.headers.get('x-user-id');
  if (!userId) {
    return NextResponse.json({ error: '请先登录' }, { status: 401 });
  }

  const cartItems = await prisma.cartItem.findMany({
    where: { userId },
    include: {
      product: {
        select: {
          id: true,
          name: true,
          slug: true,
          price: true,
          stock: true,
          images: true,
          isActive: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  // 过滤掉已下架或删除的商品
  const validItems = cartItems.filter((item) => item.product?.isActive);

  const items: CartItemOutput[] = validItems.map((item) => ({
    id: item.id,
    quantity: item.quantity,
    product: item.product!,
  }));

  return NextResponse.json({ items });
}

/**
 * POST /api/cart — 添加商品到购物车
 * 已存在则增加数量（不超过库存），不存在则新建
 */
export async function POST(request: NextRequest) {
  const userId = request.headers.get('x-user-id');
  if (!userId) {
    return NextResponse.json({ error: '请先登录' }, { status: 401 });
  }

  const body = await request.json();
  const parsed = addToCartSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: '输入数据无效', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { productId, quantity } = parsed.data;

  // 检查商品是否存在且有效
  const product = await prisma.product.findUnique({
    where: { id: productId },
  });

  if (!product || !product.isActive) {
    return NextResponse.json({ error: '商品不存在或已下架' }, { status: 404 });
  }

  if (product.stock <= 0) {
    return NextResponse.json({ error: '商品已售罄' }, { status: 400 });
  }

  // 检查库存上限
  const safeQty = Math.min(quantity, product.stock);

  // Upsert：已存在则增量，不存在则新建
  const existing = await prisma.cartItem.findUnique({
    where: { userId_productId: { userId, productId } },
  });

  let cartItem;
  if (existing) {
    const newQty = Math.min(existing.quantity + safeQty, product.stock);
    cartItem = await prisma.cartItem.update({
      where: { id: existing.id },
      data: { quantity: newQty },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            slug: true,
            price: true,
            stock: true,
            images: true,
            isActive: true,
          },
        },
      },
    });
  } else {
    cartItem = await prisma.cartItem.create({
      data: { userId, productId, quantity: safeQty },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            slug: true,
            price: true,
            stock: true,
            images: true,
            isActive: true,
          },
        },
      },
    });
  }

  return NextResponse.json(
    {
      item: {
        id: cartItem.id,
        quantity: cartItem.quantity,
        product: cartItem.product,
      },
    },
    { status: 201 }
  );
}
