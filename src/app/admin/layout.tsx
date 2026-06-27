import { redirect } from 'next/navigation';
import { getAuthFromCookies } from '@/lib/auth';
import Link from 'next/link';

export const metadata = {
  title: { default: '后台管理', template: '%s - Mini Mall 后台' },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const auth = await getAuthFromCookies();

  if (!auth || auth.role !== 'ADMIN') {
    redirect('/auth/login?redirect=/admin');
  }

  const navItems = [
    { href: '/admin', label: '仪表盘', icon: '📊' },
    { href: '/admin/products', label: '商品管理', icon: '📦' },
    { href: '/admin/categories', label: '分类管理', icon: '🏷️' },
    { href: '/admin/orders', label: '订单管理', icon: '📋' },
    { href: '/admin/users', label: '用户管理', icon: '👥' },
  ];

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)]">
      {/* 侧边栏 */}
      <aside className="w-56 bg-gray-100 border-r border-gray-300 flex-shrink-0">
        <nav className="p-4 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-gray-800 hover:bg-gray-200 transition-colors"
            >
              <span>{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>

      {/* 主内容区 */}
      <main className="flex-1 p-6 bg-white">{children}</main>
    </div>
  );
}
