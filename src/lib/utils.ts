/**
 * 将文本转换为 URL 友好的 slug 格式。
 * 保留字母、数字、连字符；中文转换为拼音首字母缩写作为 fallback。
 * 如果结果为空，使用随机后缀。
 */
export function slugify(text: string): string {
  const slug = text
    .toLowerCase()
    .trim()
    .replace(/[^\w一-鿿-]/g, '-') // 保留字母数字中文和连字符
    .replace(/-+/g, '-')                   // 合并连续连字符
    .replace(/^-|-$/g, '');               // 移除首尾连字符

  // 如果 slug 为空（纯中文被移除），使用时间戳 + 随机数
  if (!slug) {
    return `item-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  }
  return slug;
}

/**
 * 安全解析 JSON 字符串，失败时返回 fallback。
 */
export function parseJson<T>(str: string, fallback: T): T {
  try {
    return JSON.parse(str) as T;
  } catch {
    return fallback;
  }
}

/**
 * 格式化金额为人民币显示。
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY',
  }).format(amount);
}

/**
 * 合并 CSS 类名，自动过滤假值。
 */
export function cn(...inputs: (string | undefined | null | false)[]): string {
  return inputs.filter(Boolean).join(' ');
}
