/** VIP 等级配置 */
export const VIP_LEVELS = [
  { level: 0, name: '普通会员', minSpent: 0, discountRate: 1, label: '无折扣' },
  { level: 1, name: 'VIP1', minSpent: 1000, discountRate: 0.95, label: '9.5 折' },
  { level: 2, name: 'VIP2', minSpent: 5000, discountRate: 0.9, label: '9 折' },
] as const;

export type VipLevelConfig = (typeof VIP_LEVELS)[number];

/** 根据累计消费金额获取 VIP 等级配置 */
export function getVipLevel(totalSpent: number): VipLevelConfig {
  for (let i = VIP_LEVELS.length - 1; i >= 0; i--) {
    if (totalSpent >= VIP_LEVELS[i].minSpent) return VIP_LEVELS[i];
  }
  return VIP_LEVELS[0];
}
