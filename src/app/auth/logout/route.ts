import { NextResponse } from 'next/server';
import { clearAuthCookie } from '@/lib/auth';

/**
 * GET /auth/logout
 * 清除 cookie 并重定向到首页
 */
export async function GET() {
  await clearAuthCookie();
  return NextResponse.redirect(new URL('/', 'http://localhost:3000'));
}
