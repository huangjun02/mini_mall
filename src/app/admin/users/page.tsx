'use client';

import { useState, useEffect, useCallback } from 'react';

type UserItem = {
  id: string;
  email: string;
  name: string;
  role: string;
  vipLevel: number;
  totalSpent: number;
  createdAt: string;
  _count: { orders: number };
};

export default function AdminUsersPage() {
  const [data, setData] = useState<{
    users: UserItem[];
    total: number;
    totalPages: number;
  }>({ users: [], total: 0, totalPages: 0 });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<UserItem | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: '10' });
    if (search) params.set('search', search);
    const res = await fetch(`/api/admin/users?${params}`);
    const json = await res.json();
    setData(json);
    setLoading(false);
  }, [page, search]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDelete = async (id: string) => {
    if (!confirm('确认删除该用户？此操作不可撤销。')) return;
    const res = await fetch(`/api/admin/users/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      const json = await res.json();
      alert(json.error || '删除失败');
      return;
    }
    fetchData();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">用户管理</h1>
        <button
          onClick={() => {
            setEditing(null);
            setShowForm(true);
          }}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700"
        >
          新增用户
        </button>
      </div>

      {/* 搜索 */}
      <div className="mb-4">
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="搜索用户名称或邮箱..."
          className="border border-gray-400 rounded-lg px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 w-72"
        />
      </div>

      {/* 表格 */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 border-b">
            <tr>
              <th className="text-left p-3 font-semibold text-gray-900">用户</th>
              <th className="text-left p-3 font-semibold text-gray-900">邮箱</th>
              <th className="text-center p-3 font-semibold text-gray-900">角色</th>
              <th className="text-center p-3 font-semibold text-gray-900">VIP</th>
              <th className="text-right p-3 font-semibold text-gray-900">消费</th>
              <th className="text-center p-3 font-semibold text-gray-900">订单</th>
              <th className="text-left p-3 font-semibold text-gray-900">注册时间</th>
              <th className="text-right p-3 font-semibold text-gray-900">操作</th>
            </tr>
          </thead>
          <tbody>
            {data.users.length === 0 && (
              <tr>
                <td colSpan={8} className="text-center py-8 text-gray-500 text-sm">
                  暂无数据
                </td>
              </tr>
            )}
            {data.users.map((user) => (
              <tr key={user.id} className="border-b hover:bg-blue-50">
                <td className="p-3 font-medium text-gray-900">{user.name}</td>
                <td className="p-3 text-gray-600">{user.email}</td>
                <td className="p-3 text-center">
                  <span
                    className={`text-xs px-2 py-1 rounded-full font-medium ${
                      user.role === 'ADMIN'
                        ? 'bg-purple-100 text-purple-800'
                        : 'bg-gray-200 text-gray-700'
                    }`}
                  >
                    {user.role === 'ADMIN' ? '管理员' : '用户'}
                  </span>
                </td>
                <td className="p-3 text-center">
                  {user.vipLevel > 0 ? (
                    <span className="text-xs px-2 py-1 rounded-full font-medium bg-amber-100 text-amber-800">
                      VIP{user.vipLevel}
                    </span>
                  ) : (
                    <span className="text-gray-500">-</span>
                  )}
                </td>
                <td className="p-3 text-right text-gray-900">
                  ¥{user.totalSpent.toLocaleString()}
                </td>
                <td className="p-3 text-center text-gray-900">
                  {user._count.orders}
                </td>
                <td className="p-3 text-gray-600">
                  {new Date(user.createdAt).toLocaleDateString('zh-CN')}
                </td>
                <td className="p-3 text-right space-x-2">
                  <button
                    onClick={() => {
                      setEditing(user);
                      setShowForm(true);
                    }}
                    className="text-blue-600 hover:text-blue-800 text-sm"
                  >
                    编辑
                  </button>
                  <button
                    onClick={() => handleDelete(user.id)}
                    className="text-red-600 hover:text-red-800 text-sm"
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

      {loading && (
        <div className="text-center py-4 text-sm text-gray-500">加载中...</div>
      )}

      {/* 表单弹窗 */}
      {showForm && (
        <UserForm
          initialData={editing}
          onSaved={() => {
            setShowForm(false);
            setEditing(null);
            fetchData();
          }}
          onCancel={() => {
            setShowForm(false);
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}

/* ============ 用户表单弹窗 ============ */

function UserForm({
  initialData,
  onSaved,
  onCancel,
}: {
  initialData: UserItem | null;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState({
    name: initialData?.name || '',
    email: initialData?.email || '',
    password: '',
    role: initialData?.role || 'USER',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    const url = initialData
      ? `/api/admin/users/${initialData.id}`
      : '/api/admin/users';
    const method = initialData ? 'PUT' : 'POST';

    const body: Record<string, unknown> = {
      name: form.name,
      email: form.email,
      role: form.role,
    };
    // 仅在有输入密码时传递
    if (form.password) body.password = form.password;

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    const data = await res.json();
    setSaving(false);

    if (!res.ok) {
      setError(data.error || '保存失败');
      return;
    }
    onSaved();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md shadow-xl">
        <h2 className="text-lg font-semibold mb-4">
          {initialData ? '编辑用户' : '新增用户'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 text-red-600 text-sm px-4 py-2 rounded">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-800 mb-1">
              姓名
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
              className="w-full border border-gray-400 rounded-lg px-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-800 mb-1">
              邮箱
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
              className="w-full border border-gray-400 rounded-lg px-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-800 mb-1">
              密码{initialData ? '（留空则不修改）' : ''}
            </label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required={!initialData}
              minLength={6}
              placeholder={initialData ? '留空则不修改密码' : '至少6个字符'}
              className="w-full border border-gray-400 rounded-lg px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-800 mb-1">
              角色
            </label>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="w-full border border-gray-400 rounded-lg px-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="USER">普通用户</option>
              <option value="ADMIN">管理员</option>
            </select>
          </div>

          <div className="flex gap-3 justify-end pt-2">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? '保存中...' : '保存'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
