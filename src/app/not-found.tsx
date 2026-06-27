import Link from 'next/link';

export default function NotFoundPage() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-4">
      <h1 className="text-6xl font-bold text-gray-300 mb-4">404</h1>
      <p className="text-gray-500 text-lg mb-2">页面未找到</p>
      <p className="text-gray-400 text-sm mb-8">您访问的页面不存在或已下架</p>
      <Link
        href="/"
        className="bg-blue-600 text-white px-6 py-2.5 rounded-lg text-sm hover:bg-blue-700 transition-colors"
      >
        返回首页
      </Link>
    </div>
  );
}
