/**
 * 将文本转换为 URL 友好的 slug 格式。
 * 只保留小写字母、数字和连字符。
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w一-鿿-]/g, '-') // 非字母数字中文替换为连字符
    .replace(/[一-鿿]/g, '')       // 移除中文字符
    .replace(/-+/g, '-')                   // 合并连续连字符
    .replace(/^-|-$/g, '');               // 移除首尾连字符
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
