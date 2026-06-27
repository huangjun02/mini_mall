---
name: api-crud-generator
description: 当需要为数据库模型（如 Product、Category、Order）生成完整的 CRUD 功能链路时使用——包括 Prisma 查询函数、API Route 处理器和后台管理页面
version: "1.0.0"
metadata:
  tags: [crud, api, prisma, admin, nextjs]
---

# API CRUD 生成器

## 概述

为数据库模型一键生成三层 CRUD 链路：Prisma 数据访问 → REST API Route → 后台管理页面。遵循项目的 Server Component 直调 Prisma、Client Component 调 API 的数据获取策略。

**核心原则：** 每层职责单一——Prisma 层只管数据、API 层只管校验和路由、页面层只管展示和交互。三层之间通过明确的类型接口连接。

## 何时使用

以下场景触发此技能：

- 为新数据库模型搭建管理后台（如 Product、Category、Order）
- 需要完整的增删改查 API 端点
- 项目中出现"帮我给 XX 模型加个 CRUD"
- 管理后台需要新的数据管理页面（表格 + 表单弹窗）

**不适用场景：**
- 只需单个查询或只读接口 → 手动写一个 route.ts 即可
- 纯前台展示（如商品列表页）→ 不走此技能，直接 Server Component 调 Prisma

## 三层架构

```
Prisma 查询函数          API Route 处理器           管理页面
─────────────────      ──────────────────        ─────────────────
src/lib/db/             src/app/api/              src/app/admin/
  product.ts   ────→     products/route.ts  ────→  products/page.tsx
                         products/[id]/route.ts

返回纯数据类型          校验 + 鉴权 + 响应          表格 + 表单弹窗
(Server Component       (REST 端点)               (Client Component
 也可直接调用)                                      调用 API)
```

## 生成清单

每个模型的 CRUD 包含以下文件：

| 层 | 文件 | 内容 |
|----|------|------|
| Prisma | `src/lib/db/{model}.ts` | `getAll`、`getById`、`create`、`update`、`remove` 函数 |
| API | `src/app/api/{model}s/route.ts` | `GET`（分页列表）、`POST`（创建） |
| API | `src/app/api/{model}s/[id]/route.ts` | `GET`（详情）、`PUT`（更新）、`DELETE`（删除） |
| 页面 | `src/app/admin/{model}s/page.tsx` | 数据表格 + 搜索 + 分页 + 创建/编辑弹窗表单 |

## 实现模板

### 1. Prisma 查询层 (`src/lib/db/{model}.ts`)

```ts
import { prisma } from '@/lib/prisma';
import type { Prisma } from '@/generated/prisma';

// --- 类型定义 ---
export type {model}WithRelations = Prisma.{Model}GetPayload<{
  include: { /* 关联字段 */ };
}>;

// --- 分页列表 ---
export async function get{Models}(params: {
  page?: number;
  limit?: number;
  search?: string;
  sort?: string;
}) {
  const { page = 1, limit = 12, search, sort } = params;
  const where: Prisma.{Model}WhereInput = {};

  if (search) {
    where.name = { contains: search };
  }

  const orderBy: Prisma.{Model}OrderByWithRelationInput = 
    sort === 'newest' ? { createdAt: 'desc' } : { name: 'asc' };

  const [items, total] = await Promise.all([
    prisma.{model}.findMany({
      where,
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
      include: { /* 关联 */ },
    }),
    prisma.{model}.count({ where }),
  ]);

  return { items, total, page, totalPages: Math.ceil(total / limit) };
}

// --- 单条查询 ---
export async function get{Model}ById(id: string) {
  return prisma.{model}.findUnique({
    where: { id },
    include: { /* 关联 */ },
  });
}

// --- 创建 ---
export async function create{Model}(data: Prisma.{Model}CreateInput) {
  return prisma.{model}.create({ data });
}

// --- 更新 ---
export async function update{Model}(id: string, data: Prisma.{Model}UpdateInput) {
  return prisma.{model}.update({ where: { id }, data });
}

// --- 删除 ---
export async function delete{Model}(id: string) {
  return prisma.{model}.delete({ where: { id } });
}
```

**注意：**
- 关联字段用 Prisma 命名约定：`{Model}GetPayload`、`{Model}WhereInput` 等
- 图像等 JSON 字段在函数内用 `parseJson`/`JSON.stringify` 处理
- 若模型有 `isActive` 字段，列表查询默认只返回 `isActive: true`

### 2. API Route 层 (`src/app/api/{model}s/route.ts`)

```ts
import { NextRequest, NextResponse } from 'next/server';
import { get{Models}, create{Model} } from '@/lib/db/{model}';
import { {model}Schema, paginationSchema } from '@/lib/validations';

// GET /api/{model}s?page=1&limit=12&search=&sort=newest
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const query = paginationSchema.parse({
    page: searchParams.get('page'),
    limit: searchParams.get('limit'),
  });
  const search = searchParams.get('search') || undefined;
  const sort = searchParams.get('sort') || 'newest';

  const result = await get{Models}({ ...query, search, sort });
  return NextResponse.json(result);
}

// POST /api/{model}s — 管理员创建
export async function POST(request: NextRequest) {
  const role = request.headers.get('x-user-role');
  if (role !== 'ADMIN') {
    return NextResponse.json({ error: '无权限' }, { status: 403 });
  }

  const body = await request.json();
  const parsed = {model}Schema.parse(body);
  const item = await create{Model}(parsed);
  return NextResponse.json({ item }, { status: 201 });
}
```

### 3. API Route 层 (`src/app/api/{model}s/[id]/route.ts`)

```ts
import { NextRequest, NextResponse } from 'next/server';
import { get{Model}ById, update{Model}, delete{Model} } from '@/lib/db/{model}';
import { {model}Schema } from '@/lib/validations';

// GET /api/{model}s/[id]
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const item = await get{Model}ById(id);
  if (!item) {
    return NextResponse.json({ error: '未找到' }, { status: 404 });
  }
  return NextResponse.json({ item });
}

// PUT /api/{model}s/[id] — 管理员更新
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const role = request.headers.get('x-user-role');
  if (role !== 'ADMIN') {
    return NextResponse.json({ error: '无权限' }, { status: 403 });
  }

  const { id } = await params;
  const body = await request.json();
  const parsed = {model}Schema.partial().parse(body);
  const item = await update{Model}(id, parsed);
  return NextResponse.json({ item });
}

// DELETE /api/{model}s/[id] — 管理员删除
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const role = _request.headers.get('x-user-role');
  if (role !== 'ADMIN') {
    return NextResponse.json({ error: '无权限' }, { status: 403 });
  }

  const { id } = await params;
  await delete{Model}(id);
  return NextResponse.json({ success: true });
}
```

### 4. 管理页面 (`src/app/admin/{model}s/page.tsx`)

管理页面结构：

```
src/app/admin/{model}s/
├── page.tsx              # Server Component — 初始数据加载
├── {Model}Table.tsx       # Client Component — 表格 + 搜索 + 分页
└── {Model}Form.tsx        # Client Component — 创建/编辑弹窗表单
```

**page.tsx 模板：**

```tsx
import { prisma } from '@/lib/prisma';
import { {Model}Table } from './{Model}Table';

export default async function Admin{Models}Page() {
  // Server Component 直调 Prisma 加载首页数据
  const [items, total] = await Promise.all([
    prisma.{model}.findMany({
      orderBy: { createdAt: 'desc' as const },
      take: 12,
      include: { /* 关联 */ },
    }),
    prisma.{model}.count(),
  ]);

  return (
    <div>
      <h1>{model}管理</h1>
      <{Model}Table
        initialData={{ items: items as any, total, page: 1, totalPages: Math.ceil(total / 12) }}
      />
    </div>
  );
}
```

**{Model}Table.tsx 模板（Client Component）：**

```tsx
'use client';

import { useState, useEffect, useCallback } from 'react';
import { {Model}Form } from './{Model}Form';

type {Model}Item = { /* 类型定义 */ };

export function {Model}Table({
  initialData,
}: {
  initialData: { items: {Model}Item[]; total: number; page: number; totalPages: number };
}) {
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<{Model}Item | null>(null);
  const [showForm, setShowForm] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: '12' });
    if (search) params.set('search', search);
    const res = await fetch(`/api/{model}s?${params}`);
    const json = await res.json();
    setData(json);
    setLoading(false);
  }, [page, search]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDelete = async (id: string) => {
    if (!confirm('确认删除？')) return;
    await fetch(`/api/{model}s/${id}`, { method: 'DELETE' });
    fetchData();
  };

  const handleSave = async (formData: any) => {
    const url = editing ? `/api/{model}s/${editing.id}` : '/api/{model}s';
    const method = editing ? 'PUT' : 'POST';
    await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData) });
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
          placeholder="搜索..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="border rounded px-3 py-2"
        />
        <button onClick={() => setShowForm(true)} className="bg-blue-600 text-white px-4 py-2 rounded">
          新增
        </button>
      </div>

      {/* 数据表格 */}
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b">
            <th className="text-left p-2">名称</th>
            <th className="text-left p-2">创建时间</th>
            <th className="text-right p-2">操作</th>
          </tr>
        </thead>
        <tbody>
          {data.items.map((item: any) => (
            <tr key={item.id} className="border-b">
              <td className="p-2">{item.name}</td>
              <td className="p-2">{new Date(item.createdAt).toLocaleDateString('zh-CN')}</td>
              <td className="p-2 text-right">
                <button onClick={() => { setEditing(item); setShowForm(true); }} className="text-blue-600 mr-2">
                  编辑
                </button>
                <button onClick={() => handleDelete(item.id)} className="text-red-600">
                  删除
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* 分页 */}
      {data.totalPages > 1 && (
        <div className="flex gap-2 mt-4 justify-center">
          {Array.from({ length: data.totalPages }, (_, i) => (
            <button
              key={i}
              onClick={() => setPage(i + 1)}
              className={`px-3 py-1 rounded ${page === i + 1 ? 'bg-blue-600 text-white' : 'bg-gray-100'}`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}

      {/* 表单弹窗 */}
      {showForm && (
        <{Model}Form
          initialData={editing}
          onSave={handleSave}
          onCancel={() => { setShowForm(false); setEditing(null); }}
        />
      )}

      {loading && <div className="text-center py-4">加载中...</div>}
    </div>
  );
}
```

**{Model}Form.tsx 模板（Client Component）：**

```tsx
'use client';

import { useState } from 'react';

export function {Model}Form({
  initialData,
  onSave,
  onCancel,
}: {
  initialData?: any;
  onSave: (data: any) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState({
    name: initialData?.name || '',
    /* 其他字段 */
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await onSave(form);
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h2 className="text-lg font-semibold mb-4">
          {initialData ? '编辑' : '新增'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">名称</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
              className="w-full border rounded px-3 py-2"
            />
          </div>
          {/* 其他字段按模型调整 */}
          <div className="flex gap-3 justify-end">
            <button type="button" onClick={onCancel} className="px-4 py-2 border rounded">
              取消
            </button>
            <button type="submit" disabled={saving} className="px-4 py-2 bg-blue-600 text-white rounded">
              {saving ? '保存中...' : '保存'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
```

## 各模型特殊处理

### Product（商品）

**关联：** `include: { category: { select: { id, name, slug } } }`

**特殊字段：**
- `images`：JSON 字符串 → 表单中用逗号分隔的 URL 输入，保存时 `JSON.stringify(urls.split(',').map(s => s.trim()))`，读取时 `JSON.parse(images)`
- `price`：前端显示时用 `formatCurrency`，输入时保持数字
- `isActive`：表单中加一个切换开关
- `categoryId`：表单中下拉选择分类（从 `GET /api/categories` 获取）

**列表排序：** 默认 `createdAt: 'desc'`，支持 `price_asc` / `price_desc`

**搜索：** 按 `name` 模糊搜索

### Category（分类）

**关联：** 列表查询时附带 `_count: { select: { products: true } }` 显示商品数

**特殊字段：**
- `slug`：从 `name` 自动生成（`slugify` 函数），也可手动输入
- `imageUrl`：可选的图片 URL 输入
- `description`：可选的 textarea

**列表排序：** 默认 `name: 'asc'`

**删除保护：** 删除前检查是否有关联商品，有则提示无法删除

### Order（订单）

**关联：** `include: { items: true, user: { select: { id, email, name } } }`

**特殊处理：**
- **只读为主**：管理员通常只需查看和修改状态，不需要创建/编辑订单
- `status`：下拉选择 `PENDING | PAID | SHIPPED | DELIVERED | CANCELLED`
- `totalAmount` / `originalAmount`：用 `formatCurrency` 显示
- `shippingAddress`：JSON 字符串 → 解析后格式化显示
- `items`：订单详情中展开显示

**列表排序：** 默认 `createdAt: 'desc'`

**API 差异：**
- 不生成 `POST`（订单由前台结算创建，后台不创建订单）
- `PUT` 仅更新 `status` 字段

## 代码生成顺序

生成一个模型的完整 CRUD 时，严格按以下顺序：

1. **类型定义** → 从 Prisma schema 确认模型名、字段、关联
2. **Prisma 查询层** → `src/lib/db/{model}.ts`
3. **Zod 校验** → 在 `src/lib/validations.ts` 中添加/确认校验 schema
4. **API Route** → `src/app/api/{model}s/route.ts` 和 `[id]/route.ts`
5. **管理页面** → `src/app/admin/{model}s/page.tsx` + `{Model}Table.tsx` + `{Model}Form.tsx`

## 命名约定

用 `{model}` 表示模型名的 camelCase（如 `product`），`{Model}` 表示 PascalCase（如 `Product`），`{model}s` 表示复数 kebab-case（如 `products`）：

| 占位符 | Product 示例 | Category 示例 | Order 示例 |
|---------|-------------|---------------|------------|
| `{model}` | `product` | `category` | `order` |
| `{Model}` | `Product` | `Category` | `Order` |
| `{model}s` | `products` | `categories` | `orders` |
| `{Models}` | `Products` | `Categories` | `Orders` |

## 常见错误

| 错误 | 正确做法 |
|------|---------|
| API Route 里直调 Prisma | 必须经过 `src/lib/db/` 查询函数层 |
| 忘记 JSON 字段的序列化/反序列化 | images、shippingAddress 写入前 `JSON.stringify`，读取后 `JSON.parse` |
| 管理页面全用 Server Component | 表格交互（搜索、分页、弹窗）必须用 Client Component |
| PUT 路由用了 `params.id` 而非 `await params` | Next.js 16 中 params 是 `Promise`，必须 `await` |
| 表单中价格用字符串类型 | 提交前用 `Number()` 转换 |
| 删除时没做关联检查 | Category 删除前检查 `_count.products` |

## 验证清单

生成完成后逐项检查：

- [ ] `prisma db push` 无报错
- [ ] 管理页面列表正常加载
- [ ] 搜索和分页功能正常
- [ ] 新增弹窗可打开、可提交，数据写入数据库
- [ ] 编辑弹窗可打开、预填数据正确、可更新
- [ ] 删除操作有确认提示，删除后列表刷新
- [ ] 非管理员调用 POST/PUT/DELETE 返回 403
- [ ] JSON 字段（images、shippingAddress）读写正确
