import { z } from 'zod';

/** 分类校验 schema */
export const categorySchema = z.object({
  name: z.string().min(1, '分类名称不能为空').max(50, '分类名称最多50个字符'),
  slug: z
    .string()
    .min(1)
    .max(50)
    .regex(/^[a-z0-9-]+$/, 'slug 只能包含小写字母、数字和连字符')
    .optional(),
  description: z.string().max(500, '描述最多500个字符').optional(),
  imageUrl: z.string().url('请输入有效的 URL').optional().or(z.literal('')),
});

/** 分页查询参数 */
export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
});
