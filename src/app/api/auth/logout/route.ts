import { NextResponse } from 'next/server';
import { clearAuthCookie } from '@/lib/auth';

/**
 * POST /api/auth/logout
 * 清除 auth_token cookie，退出登录
 */
export async function POST() {
  await clearAuthCookie();
  return NextResponse.json({ success: true });
}
