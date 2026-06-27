'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useRef } from 'react';

type CategoryOption = {
  id: string;
  name: string;
  slug: string;
  _count: { products: number };
};

/** 搜索栏 + 分类标签切换——Client Component */
export function ProductSearch({
  categories,
  currentCategory,
  currentSearch,
}: {
  categories: CategoryOption[];
  currentCategory?: string;
  currentSearch?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /** 更新 URL 查询参数 */
  const pushParams = useCallback(
    (updates: Record<string, string | undefined>) => {
      const params = new URLSearchParams(searchParams.toString());

      Object.entries(updates).forEach(([key, value]) => {
        if (value) {
          params.set(key, value);
        } else {
          params.delete(key);
        }
      });

      // 修改搜索/分类时重置页码
      if (!('page' in updates)) {
        params.delete('page');
      }

      const query = params.toString();
      router.push(query ? `/?${query}` : '/');
    },
    [router, searchParams]
  );

  /** 防抖搜索 */
  const handleSearchChange = (value: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      pushParams({ search: value || undefined, category: currentCategory });
    }, 300);
  };

  return (
    <div className="space-y-4">
      {/* 搜索输入框 */}
      <div className="relative">
        <svg
          className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
        <input
          type="text"
          defaultValue={currentSearch || ''}
          onChange={(e) => handleSearchChange(e.target.value)}
          placeholder="搜索商品..."
          className="w-full pl-10 pr-4 py-3 border border-gray-400 rounded-lg text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* 分类标签 */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => pushParams({ category: undefined, search: currentSearch })}
          className={`px-4 py-1.5 rounded-full text-sm transition-colors ${
            !currentCategory
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          全部
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() =>
              pushParams({ category: cat.slug, search: currentSearch })
            }
            className={`px-4 py-1.5 rounded-full text-sm transition-colors ${
              currentCategory === cat.slug
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {cat.name}
            <span className="ml-1 text-xs opacity-70">
              ({cat._count.products})
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
