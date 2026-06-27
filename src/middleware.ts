import { NextResponse, type NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

/** 需要登录的路由前缀 */
const PROTECTED_ROUTES = [
  '/checkout',
  '/orders',
  '/api/cart',
  '/api/orders',
];

/** 需要管理员权限的路由前缀 */
const ADMIN_ROUTES = ['/admin', '/api/admin'];

/** JWT 密钥——Edge 环境无法 import auth.ts，需独立定义（与 auth.ts 保持一致） */
function getJwtSecret(): Uint8Array {
  // Edge runtime 无 process.env，使用 Deno.env 或直接硬编码开发密钥
  try {
    const secret = process.env.JWT_SECRET;
    if (secret) return new TextEncoder().encode(secret);
  } catch { /* Edge 环境 process.env 不可用 */ }
  return new TextEncoder().encode('dev-secret-change-in-production-abc123');
}

const JWT_SECRET = getJwtSecret();

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('auth_token')?.value;

  // 判断是否为受保护路由
  const needsAuth = PROTECTED_ROUTES.some((p) => pathname.startsWith(p));
  const needsAdmin = ADMIN_ROUTES.some((p) => pathname.startsWith(p));

  if (!needsAuth && !needsAdmin) {
    return NextResponse.next();
  }

  // 无 token → 重定向到登录页
  if (!token) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: '请先登录' }, { status: 401 });
    }
    const loginUrl = new URL('/auth/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 验证 JWT
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);

    // 确保 JWT 载荷包含必要字段
    const role = payload.role;
    const userId = payload.userId;
    if (typeof role !== 'string' || typeof userId !== 'string') {
      throw new Error('JWT 载荷无效');
    }

    // 管理员路由检查
    if (needsAdmin && role !== 'ADMIN') {
      if (pathname.startsWith('/api/')) {
        return NextResponse.json({ error: '无权限' }, { status: 403 });
      }
      return NextResponse.redirect(new URL('/', request.url));
    }

    // 将用户信息注入请求头，供下游 API route 使用
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('x-user-id', userId);
    requestHeaders.set('x-user-role', role);

    return NextResponse.next({ request: { headers: requestHeaders } });
  } catch {
    // JWT 无效或过期
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: '登录已过期，请重新登录' }, { status: 401 });
    }
    const loginUrl = new URL('/auth/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }
}

/** 匹配路由配置 */
export const config = {
  matcher: [
    '/admin/:path*',
    '/checkout',
    '/orders/:path*',
    '/api/admin/:path*',
    '/api/cart/:path*',
    '/api/orders/:path*',
  ],
};
