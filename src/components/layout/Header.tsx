'use client';

import Link from 'next/link';
import { useAuth } from './AuthProvider';
import { useCart } from './CartProvider';

/** 顶部导航栏——Client Component */
export function Header() {
  const { user, loading, logout } = useAuth();
  const { totalCount } = useCart();

  /** VIP 等级标签 */
  const vipBadge =
    user && user.vipLevel && user.vipLevel > 0
      ? `VIP${user.vipLevel}`
      : null;

  return (
    <header className="border-b border-gray-200 bg-white sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="text-lg font-bold text-gray-900">
          Mini Mall
        </Link>

        {/* 导航链接 */}
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/" className="text-gray-600 hover:text-gray-900">
            首页
          </Link>
          <Link
            href="/cart"
            className="text-gray-600 hover:text-gray-900 relative"
          >
            购物车
            {totalCount > 0 && (
              <span className="absolute -top-2 -right-4 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                {totalCount > 99 ? '99+' : totalCount}
              </span>
            )}
          </Link>

          {loading ? (
            <span className="w-16 h-4 bg-gray-100 rounded animate-pulse" />
          ) : user ? (
            <>
              <span className="text-gray-600">
                {user.name}
                {vipBadge && (
                  <span className="ml-1.5 text-xs bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full font-medium">
                    {vipBadge}
                  </span>
                )}
              </span>
              {user.role === 'ADMIN' && (
                <Link
                  href="/admin"
                  className="text-blue-600 hover:text-blue-800 font-medium"
                >
                  后台管理
                </Link>
              )}
              <button
                onClick={logout}
                className="text-gray-500 hover:text-gray-700"
              >
                退出
              </button>
            </>
          ) : (
            <>
              <Link
                href="/auth/login"
                className="text-gray-600 hover:text-gray-900"
              >
                登录
              </Link>
              <Link
                href="/auth/register"
                className="bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700 transition-colors"
              >
                注册
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
