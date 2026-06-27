'use client';

import { useState, useEffect, useCallback } from 'react';
import { CategoryForm } from './CategoryForm';

/** 分类列表项类型 */
type CategoryItem = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  createdAt: Date | string;
  _count?: { products: number };
};

export function CategoryTable({
  initialData,
}: {
  initialData: {
    items: CategoryItem[];
    total: number;
    page: number;
    totalPages: number;
  };
}) {
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<CategoryItem | null>(null);
  const [showForm, setShowForm] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: '12' });
    if (search) params.set('search', search);
    const res = await fetch(`/api/admin/categories?${params}`);
    const json = await res.json();
    setData(json);
    setLoading(false);
  }, [page, search]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  /** 删除分类 */
  const handleDelete = async (id: string) => {
    if (!confirm('确认删除该分类？')) return;
    const res = await fetch(`/api/admin/categories/${id}`, { method: 'DELETE' });
    const json = await res.json();
    if (!res.ok) {
      alert(json.error || '删除失败');
      return;
    }
    fetchData();
  };

  /** 保存（新增或编辑） */
  const handleSave = async (formData: Record<string, unknown>) => {
    const url = editing
      ? `/api/admin/categories/${editing.id}`
      : '/api/admin/categories';
    const method = editing ? 'PUT' : 'POST';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });
    if (!res.ok) {
      const json = await res.json();
      alert(json.error || '保存失败');
      return;
    }
    setShowForm(false);
    setEditing(null);
    fetchData();
  };

  return (
    <div>
      {/* 搜索栏 */}
      <div className="flex gap-4 mb-4">
        <input
          type="text"
          placeholder="搜索分类名称..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="border border-gray-400 rounded-lg px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
        />
        <button
          onClick={() => {
            setEditing(null);
            setShowForm(true);
          }}
          className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700"
        >
          新增分类
        </button>
      </div>

      {/* 数据表格 */}
      <div className="bg-white rounded shadow-sm border border-gray-200">
        <table className="w-full">
          <thead>
            <tr className="border-b bg-gray-100">
              <th className="text-left p-3 text-sm font-semibold text-gray-900">
                分类名称
              </th>
              <th className="text-left p-3 text-sm font-semibold text-gray-900">
                Slug
              </th>
              <th className="text-center p-3 text-sm font-semibold text-gray-900">
                商品数量
              </th>
              <th className="text-left p-3 text-sm font-semibold text-gray-900">
                创建时间
              </th>
              <th className="text-right p-3 text-sm font-semibold text-gray-900">
                操作
              </th>
            </tr>
          </thead>
          <tbody>
            {data.items.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="text-center py-8 text-gray-500 text-sm"
                >
                  暂无数据
                </td>
              </tr>
            )}
            {data.items.map((item) => (
              <tr key={item.id} className="border-b hover:bg-blue-50">
                <td className="p-3 text-sm font-medium text-gray-900">{item.name}</td>
                <td className="p-3 text-sm text-gray-600">{item.slug}</td>
                <td className="p-3 text-sm text-center text-gray-900">
                  {item._count?.products ?? 0}
                </td>
                <td className="p-3 text-sm text-gray-600">
                  {new Date(item.createdAt).toLocaleDateString('zh-CN')}
                </td>
                <td className="p-3 text-sm text-right">
                  <button
                    onClick={() => {
                      setEditing(item);
                      setShowForm(true);
                    }}
                    className="text-blue-600 hover:text-blue-800 mr-3"
                  >
                    编辑
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="text-red-600 hover:text-red-800"
                  >
                    删除
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 分页 */}
      {data.totalPages > 1 && (
        <div className="flex gap-2 mt-4 justify-center">
          {Array.from({ length: data.totalPages }, (_, i) => (
            <button
              key={i}
              onClick={() => setPage(i + 1)}
              className={`px-3 py-1 rounded text-sm ${
                page === i + 1
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 hover:bg-gray-200'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}

      {/* 表单弹窗 */}
      {showForm && (
        <CategoryForm
          initialData={editing}
          onSave={handleSave}
          onCancel={() => {
            setShowForm(false);
            setEditing(null);
          }}
        />
      )}

      {loading && (
        <div className="text-center py-4 text-sm text-gray-500">加载中...</div>
      )}
    </div>
  );
}
