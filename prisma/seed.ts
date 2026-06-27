import { PrismaClient } from '../src/generated/prisma/client';
import { PrismaLibSql } from '@prisma/adapter-libsql';

const adapter = new PrismaLibSql({ url: 'file:./dev.db' });
const prisma = new PrismaClient({ adapter });

async function seed() {
  // 密码统一为 "admin123" 或 "user123"，用 bcrypt 预计算的哈希值
  const adminHash = '$2b$12$6QQqXXdG095mAPskVC5Uh.5lhVzOKuqozXX7g//YBGex9UtVHrpsy'; // admin123
  const userHash = '$2b$12$7n2qx4wnKKeWd2jhWc7YA.naHFUGVOM.97yj0RhytdXahmG1VDTR2';  // user123

  // 创建管理员
  const admin = await prisma.user.upsert({
    where: { email: 'admin@minimall.com' },
    update: {},
    create: {
      email: 'admin@minimall.com',
      passwordHash: adminHash, // admin123 或 user123
      name: '管理员',
      role: 'ADMIN',
    },
  });

  // 创建测试用户
  const user = await prisma.user.upsert({
    where: { email: 'user@minimall.com' },
    update: {},
    create: {
      email: 'user@minimall.com',
      passwordHash: userHash, // user123
      name: '测试用户',
      role: 'USER',
    },
  });

  // VIP1 用户（消费 1500）
  await prisma.user.upsert({
    where: { email: 'vip1@minimall.com' },
    update: {},
    create: {
      email: 'vip1@minimall.com',
      passwordHash: userHash, // user123
      name: 'VIP1用户',
      role: 'USER',
      totalSpent: 1500,
      vipLevel: 1,
    },
  });

  // VIP2 用户（消费 6000）
  await prisma.user.upsert({
    where: { email: 'vip2@minimall.com' },
    update: {},
    create: {
      email: 'vip2@minimall.com',
      passwordHash: userHash, // user123
      name: 'VIP2用户',
      role: 'USER',
      totalSpent: 6000,
      vipLevel: 2,
    },
  });

  // 创建分类
  const catsData = [
    { name: '电子产品', slug: 'electronics', description: '手机、电脑、平板等数码产品' },
    { name: '服装鞋帽', slug: 'clothing', description: '男装、女装、运动服饰' },
    { name: '家居生活', slug: 'home', description: '家具、家纺、收纳用品' },
    { name: '图书', slug: 'books', description: '计算机、文学、经管类图书' },
    { name: '运动户外', slug: 'sports', description: '健身器材、户外装备' },
  ];

  const cats = [];
  for (const c of catsData) {
    const cat = await prisma.category.upsert({
      where: { slug: c.slug },
      update: {},
      create: c,
    });
    cats.push(cat);
  }

  // 15 个商品
  const products = [
    { name: 'iPhone 15 Pro Max', slug: 'iphone-15-pro-max', description: 'Apple 最新旗舰手机，A17 Pro 芯片，钛金属边框，48MP 主摄。', price: 9999, stock: 50, images: JSON.stringify(['https://picsum.photos/seed/iphone1/400/400', 'https://picsum.photos/seed/iphone2/400/400']), categoryId: cats[0].id },
    { name: 'MacBook Air M3', slug: 'macbook-air-m3', description: '轻至 1.24kg，M3 芯片，15 英寸 Liquid Retina 显示屏。', price: 8999, stock: 30, images: JSON.stringify(['https://picsum.photos/seed/macbook1/400/400']), categoryId: cats[0].id },
    { name: 'AirPods Pro 2', slug: 'airpods-pro-2', description: '自适应音频，主动降噪，USB-C 充电盒。', price: 1899, stock: 0, images: JSON.stringify(['https://picsum.photos/seed/airpods1/400/400']), categoryId: cats[0].id },
    { name: '男士休闲夹克', slug: 'mens-casual-jacket', description: '春秋款修身夹克，纯棉面料，透气舒适。三种颜色可选。', price: 399, stock: 200, images: JSON.stringify(['https://picsum.photos/seed/jacket1/400/400']), categoryId: cats[1].id },
    { name: '女士连衣裙', slug: 'womens-dress', description: '法式复古风碎花连衣裙，V领设计，A字裙摆。', price: 299, stock: 150, images: JSON.stringify(['https://picsum.photos/seed/dress1/400/400']), categoryId: cats[1].id },
    { name: '跑步鞋 Ultra Boost', slug: 'running-shoes-ultra', description: '专业缓震跑步鞋，Boost 中底，透气飞织鞋面。', price: 599, stock: 80, images: JSON.stringify(['https://picsum.photos/seed/shoes1/400/400']), categoryId: cats[1].id },
    { name: '北欧简约台灯', slug: 'nordic-desk-lamp', description: '实木底座，黄铜灯杆，暖光 LED，触摸调光。', price: 199, stock: 60, images: JSON.stringify(['https://picsum.photos/seed/lamp1/400/400']), categoryId: cats[2].id },
    { name: '纯棉四件套', slug: 'cotton-bedding-set', description: '100% 长绒棉，60支高密贡缎，亲肤透气。', price: 459, stock: 40, images: JSON.stringify(['https://picsum.photos/seed/bedding1/400/400']), categoryId: cats[2].id },
    { name: '厨房收纳架', slug: 'kitchen-storage-rack', description: '多层置物架，碳钢材质，承重强，免打孔安装。', price: 129, stock: 120, images: JSON.stringify(['https://picsum.photos/seed/rack1/400/400']), categoryId: cats[2].id },
    { name: '深入理解计算机系统', slug: 'csapp-book', description: 'CS:APP 第三版中文译本，程序员必读经典。', price: 139, stock: 300, images: JSON.stringify(['https://picsum.photos/seed/csapp1/400/400']), categoryId: cats[3].id },
    { name: 'JavaScript 高级程序设计', slug: 'js-red-book', description: '红宝书第4版，前端开发进阶必备。', price: 89, stock: 250, images: JSON.stringify(['https://picsum.photos/seed/jsbook1/400/400']), categoryId: cats[3].id },
    { name: '三体全集', slug: 'three-body-trilogy', description: '刘慈欣科幻巨著，雨果奖获奖作品。全三册套装。', price: 99, stock: 500, images: JSON.stringify(['https://picsum.photos/seed/santi1/400/400']), categoryId: cats[3].id },
    { name: '瑜伽垫加厚防滑', slug: 'yoga-mat-thick', description: '6mm 加厚，TPE 环保材质，双面防滑纹理。', price: 79, stock: 180, images: JSON.stringify(['https://picsum.photos/seed/yoga1/400/400']), categoryId: cats[4].id },
    { name: '户外双肩背包 40L', slug: 'outdoor-backpack-40l', description: '防水尼龙面料，人体工学背负系统，多隔层收纳。', price: 259, stock: 90, images: JSON.stringify(['https://picsum.photos/seed/backpack1/400/400']), categoryId: cats[4].id },
    { name: '折叠露营椅', slug: 'folding-camp-chair', description: '铝合金骨架，承重 150kg，含杯架和收纳袋。', price: 169, stock: 70, images: JSON.stringify(['https://picsum.photos/seed/chair1/400/400']), categoryId: cats[4].id },
  ];

  for (const p of products) {
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: {},
      create: p,
    });
  }

  console.log('种子数据填充完成！');
  console.log(`  管理员: admin@minimall.com / admin123`);
  console.log(`  用户: user@minimall.com / user123`);
  console.log(`  VIP1: vip1@minimall.com / user123`);
  console.log(`  VIP2: vip2@minimall.com / user123`);
  console.log(`  商品: ${products.length} 个`);
  console.log(`  分类: ${cats.length} 个`);
}

seed()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
