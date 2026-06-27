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

  const handleRoleToggle = async (id: string, currentRole: string) => {
    const newRole = currentRole === 'ADMIN' ? 'USER' : 'ADMIN';
    await fetch(`/api/admin/users/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: newRole }),
    });
    fetchData();
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">用户管理</h1>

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
                  <button
                    onClick={() => handleRoleToggle(user.id, user.role)}
                    className={`text-xs px-2 py-1 rounded-full font-medium ${
                      user.role === 'ADMIN'
                        ? 'bg-purple-100 text-purple-800'
                        : 'bg-gray-200 text-gray-700'
                    }`}
                  >
                    {user.role === 'ADMIN' ? '管理员' : '用户'}
                  </button>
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
                <td className="p-3 text-right">
                  {user.role !== 'ADMIN' && (
                    <button
                      onClick={() => handleRoleToggle(user.id, user.role)}
                      className="text-blue-600 hover:text-blue-800 text-sm"
                    >
                      提升为管理员
                    </button>
                  )}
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
    </div>
  );
}
