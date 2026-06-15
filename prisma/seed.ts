#!/usr/bin/env tsx
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { POLICY_CONTENT } from '../src/lib/policies/content';

const prisma = new PrismaClient();

const CATEGORIES = [
  { name: 'Laptops', slug: 'laptops', googleProductCategory: 'Electronics > Computers > Laptops', seoCopy: 'Business laptops from Dell, HP, Lenovo and more. Intel and AMD processors, Windows Pro, fast shipping.' },
  { name: 'Desktops', slug: 'desktops', googleProductCategory: 'Electronics > Computers > Desktop Computers', seoCopy: 'Desktop computers and workstations for business, creative, and enterprise workloads.' },
  { name: 'Servers', slug: 'servers', googleProductCategory: 'Electronics > Computers > Computer Servers', seoCopy: 'Rack and tower servers from Dell PowerEdge, HPE ProLiant, and more.' },
  { name: 'Networking', slug: 'networking', googleProductCategory: 'Electronics > Networking', seoCopy: 'Switches, routers, firewalls, and wireless access points for business networks.' },
  { name: 'Printers', slug: 'printers', googleProductCategory: 'Electronics > Print, Copy, Scan & Fax > Printers', seoCopy: 'Business printers, multifunction devices, and label printers.' },
  { name: 'Monitors', slug: 'monitors', googleProductCategory: 'Electronics > Video > Computer Monitors', seoCopy: 'Business monitors from 24" to 34" ultrawide, 4K, USB-C, and ergonomic stands.' },
  { name: 'Storage', slug: 'storage', googleProductCategory: 'Electronics > Computers > Computer Components > Storage Devices', seoCopy: 'SSDs, HDDs, NAS systems, and enterprise storage solutions.' },
  { name: 'Components', slug: 'components', googleProductCategory: 'Electronics > Computers > Computer Components', seoCopy: 'CPUs, RAM, motherboards, GPUs, and power supplies.' },
  { name: 'Accessories', slug: 'accessories', googleProductCategory: 'Electronics > Computers > Computer Accessories', seoCopy: 'Keyboards, mice, docks, cables, and peripherals.' },
  { name: 'Software', slug: 'software', googleProductCategory: 'Software', seoCopy: 'Operating systems, productivity software, security, and virtualization licenses.' },
  { name: 'Refurbished', slug: 'refurbished', googleProductCategory: 'Electronics', seoCopy: 'Certified refurbished IT hardware at competitive prices.', showRefurbished: true },
];

const BRANDS = [
  { name: 'Dell', slug: 'dell', description: 'Dell business laptops, desktops, servers, and monitors.' },
  { name: 'HP', slug: 'hp', description: 'HP workstations, laptops, printers, and enterprise solutions.' },
  { name: 'Lenovo', slug: 'lenovo', description: 'Lenovo ThinkPad, ThinkCentre, and ThinkSystem products.' },
  { name: 'Cisco', slug: 'cisco', description: 'Cisco networking, security, and collaboration products.' },
  { name: 'LG', slug: 'lg', description: 'LG monitors and displays for business.' },
  { name: 'Samsung', slug: 'samsung', description: 'Samsung monitors and storage solutions.' },
  { name: 'Microsoft', slug: 'microsoft', description: 'Microsoft Surface and software licenses.' },
  { name: 'APC', slug: 'apc', description: 'APC uninterruptible power supplies and racks.' },
];

const SAMPLE_PRODUCTS = [
  {
    title: 'Dell Latitude 7450 Business Laptop Intel Core i7 16GB 512GB SSD 14"',
    slug: 'dell-latitude-7450-i7-16gb-512gb',
    sku: 'TS-DL7450-001',
    brand: 'dell',
    category: 'laptops',
    modelNumber: 'Latitude 7450',
    mpn: 'DL7450-I7-16-512',
    upc: '884116395234',
    gtin: '0884116395234',
    price: 1249.99,
    salePrice: 1099.99,
    cost: 899.99,
    msrp: 1299.99,
    mapPrice: 1099.99,
    stock: 45,
    image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800',
    specs: { Processor: 'Intel Core i7-1365U', RAM: '16GB DDR5', Storage: '512GB NVMe SSD', Display: '14" FHD IPS', OS: 'Windows 11 Pro' },
    warranty: '3 Year ProSupport',
    isFeatured: true,
    isBestSeller: true,
    feedEligible: true,
    googleProductCategory: 'Electronics > Computers > Laptops',
    shippingLabel: 'standard',
    returnPolicyLabel: '30_day_return',
  },
  {
    title: 'HP Z4 G5 Workstation Intel Xeon W5 32GB 1TB SSD NVIDIA RTX A2000',
    slug: 'hp-z4-g5-workstation-xeon-32gb',
    sku: 'TS-HPZ4-002',
    brand: 'hp',
    category: 'desktops',
    mpn: 'HP-Z4-G5-WORKSTATION',
    upc: '889894923456',
    price: 2499.99,
    cost: 1899.99,
    msrp: 2999.99,
    mapPrice: 2199.99,
    stock: 12,
    image: 'https://images.unsplash.com/photo-1587831990711-23c104ae255e?w=800',
    specs: { Processor: 'Intel Xeon W5-2465X', RAM: '32GB ECC DDR5', Storage: '1TB NVMe SSD', GPU: 'NVIDIA RTX A2000 12GB' },
    warranty: '3 Year Onsite',
    isFeatured: true,
    feedEligible: true,
    googleProductCategory: 'Electronics > Computers > Desktop Computers',
  },
  {
    title: 'Dell PowerEdge R750 2U Rack Server Dual Xeon 64GB RAID',
    slug: 'dell-poweredge-r750-2u-server',
    sku: 'TS-DLR750-003',
    brand: 'dell',
    category: 'servers',
    mpn: 'DL-R750-2U-SERVER',
    price: 5499.99,
    cost: 4299.99,
    stock: 8,
    image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800',
    specs: { FormFactor: '2U Rack', Processor: 'Dual Intel Xeon Silver 4314', RAM: '64GB DDR4 ECC', DriveBays: '8x 2.5"' },
    warranty: '5 Year ProSupport Plus',
    isQuoteOnly: false,
    isNewArrival: true,
    feedEligible: true,
    googleProductCategory: 'Electronics > Computers > Computer Servers',
  },
  {
    title: 'Cisco SG350-28 28-Port Gigabit Managed Switch',
    slug: 'cisco-sg350-28-managed-switch',
    sku: 'TS-CSCO-004',
    brand: 'cisco',
    category: 'networking',
    mpn: 'SG350-28-K9-NA',
    upc: '884918511234',
    price: 499.99,
    salePrice: 429.99,
    cost: 349.99,
    mapPrice: 429.99,
    stock: 67,
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800',
    specs: { Ports: '28 Gigabit + 2 SFP', Type: 'Managed Layer 3', Throughput: '56 Gbps' },
    warranty: 'Limited Lifetime',
    isBestSeller: true,
    feedEligible: true,
    googleProductCategory: 'Electronics > Networking > Bridges & Routers > Network Switches',
  },
  {
    title: 'LG 27UP850-W 27" 4K UHD USB-C Monitor HDR10',
    slug: 'lg-27up850-w-4k-usb-c-monitor',
    sku: 'TS-LG27-005',
    brand: 'lg',
    category: 'monitors',
    mpn: '27UP850-W',
    upc: '719192123456',
    price: 549.99,
    salePrice: 449.99,
    cost: 379.99,
    mapPrice: 449.99,
    stock: 34,
    image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800',
    specs: { Size: '27"', Resolution: '3840x2160 4K', Panel: 'IPS', Connectivity: 'USB-C 96W, HDMI, DisplayPort' },
    warranty: '3 Year Manufacturer',
    isFeatured: true,
    feedEligible: true,
    googleProductCategory: 'Electronics > Video > Computer Monitors',
  },
  {
    title: 'Lenovo ThinkPad X1 Carbon Gen 12 Intel Core i7 32GB 1TB',
    slug: 'lenovo-thinkpad-x1-carbon-gen12',
    sku: 'TS-LNX1-006',
    brand: 'lenovo',
    category: 'laptops',
    mpn: 'X1-CARBON-G12-I7',
    gtin: '0197191234567',
    price: 1899.99,
    cost: 1499.99,
    stock: 22,
    image: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800',
    specs: { Processor: 'Intel Core i7-1355U', RAM: '32GB LPDDR5', Storage: '1TB NVMe', Display: '14" WUXGA' },
    warranty: '3 Year Premier Support',
    isNewArrival: true,
    feedEligible: true,
    googleProductCategory: 'Electronics > Computers > Laptops',
  },
  {
    title: 'Samsung 990 PRO 2TB NVMe M.2 Internal SSD',
    slug: 'samsung-990-pro-2tb-nvme-ssd',
    sku: 'TS-SAM990-007',
    brand: 'samsung',
    category: 'storage',
    mpn: 'MZ-V9P2T0B/AM',
    upc: '887276751234',
    price: 179.99,
    cost: 139.99,
    stock: 120,
    image: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=800',
    specs: { Capacity: '2TB', Interface: 'PCIe 4.0 NVMe M.2', Read: '7450 MB/s', Write: '6900 MB/s' },
    warranty: '5 Year Limited',
    isBestSeller: true,
    feedEligible: true,
    googleProductCategory: 'Electronics > Computers > Computer Components > Storage Devices > Hard Drives',
  },
  {
    title: 'HP LaserJet Pro MFP M428fdw Wireless Monochrome Printer',
    slug: 'hp-laserjet-pro-m428fdw-printer',
    sku: 'TS-HPLJ-008',
    brand: 'hp',
    category: 'printers',
    mpn: 'M428fdw',
    price: 449.99,
    cost: 329.99,
    stock: 18,
    image: 'https://images.unsplash.com/photo-1612815154859-8b7f9a8e9e2a?w=800',
    specs: { Type: 'Monochrome Laser MFP', Functions: 'Print, Scan, Copy, Fax', Connectivity: 'Wi-Fi, Ethernet, USB' },
    warranty: '1 Year Onsite',
    feedEligible: true,
    googleProductCategory: 'Electronics > Print, Copy, Scan & Fax > Printers',
  },
];

async function main() {
  console.log('🌱 Seeding database...');

  // Store settings
  const existingSettings = await prisma.storeSettings.findFirst();
  if (!existingSettings) {
    await prisma.storeSettings.create({
      data: {
        storeName: 'TechSource IT Hardware',
      tagline: 'Business Technology Made Simple',
      businessAddress: '123 Technology Drive, Suite 100',
      businessCity: 'San Jose',
      businessState: 'CA',
      businessPostalCode: '95110',
      businessCountry: 'US',
      supportEmail: 'support@techsource.example.com',
      supportPhone: '1-800-555-0199',
      businessHours: 'Monday–Friday, 8:00 AM – 6:00 PM Pacific Time',
      supportResponseTime: 'Within 1 business day',
      taxRate: 0.0875,
      freeShippingThreshold: 500,
      defaultShippingCost: 9.99,
      globalMarkup: 15,
      seoDefaultTitle: 'TechSource IT Hardware | Business & Enterprise Technology',
      seoDefaultDescription: 'Shop laptops, servers, networking, and enterprise IT equipment.',
      },
    });
  }

  // Admin user
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@techsource.example.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'ChangeMe123!';
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      passwordHash,
      firstName: 'Admin',
      lastName: 'User',
      role: 'ADMIN',
    },
  });

  // Categories
  for (const [i, cat] of CATEGORIES.entries()) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: {
        name: cat.name,
        slug: cat.slug,
        description: `${cat.name} for business and enterprise`,
        seoCopy: cat.seoCopy,
        googleProductCategory: cat.googleProductCategory,
        sortOrder: i,
        showRefurbished: cat.showRefurbished || false,
      },
    });
  }

  // Brands
  for (const brand of BRANDS) {
    await prisma.brand.upsert({
      where: { slug: brand.slug },
      update: {},
      create: brand,
    });
  }

  // Distributors
  const distributors = [
    { name: 'Mock Distributor', slug: 'mock', adapterType: 'mock', testMode: true },
    { name: 'Ingram Micro', slug: 'ingram-micro', adapterType: 'api', testMode: true },
    { name: 'TD SYNNEX', slug: 'td-synnex', adapterType: 'api', testMode: true },
    { name: 'Ma Labs', slug: 'ma-labs', adapterType: 'ftp', testMode: true },
    { name: 'D&H Distributing', slug: 'dh', adapterType: 'api', testMode: true },
  ];

  for (const dist of distributors) {
    await prisma.distributor.upsert({
      where: { slug: dist.slug },
      update: {},
      create: dist,
    });
  }

  // Pricing rules
  const pricingRules = [
    { name: 'Global 15% Markup', type: 'GLOBAL' as const, markupPercent: 15, priority: 0, enforceMap: true },
    { name: 'Under $100: 25% Markup', type: 'COST_TIER' as const, markupPercent: 25, costMin: 0, costMax: 100, priority: 10 },
    { name: '$100-$500: 18% Markup', type: 'COST_TIER' as const, markupPercent: 18, costMin: 100, costMax: 500, priority: 10 },
    { name: 'Over $500: 12% Markup', type: 'COST_TIER' as const, markupPercent: 12, costMin: 500, costMax: 99999, priority: 10 },
  ];

  for (const rule of pricingRules) {
    const existing = await prisma.pricingRule.findFirst({ where: { name: rule.name } });
    if (!existing) {
      await prisma.pricingRule.create({ data: { ...rule, isActive: true } });
    }
  }

  // Inventory rules
  const invRule = await prisma.inventoryRule.findFirst();
  if (!invRule) {
    await prisma.inventoryRule.create({
      data: {
        name: 'Default Inventory Rules',
        lowStockThreshold: 5,
        hideOutOfStock: false,
        allowBackorder: false,
        recheckAtCheckout: true,
        globalStockThreshold: 1,
      },
    });
  }

  // Policy pages
  for (const [type, policy] of Object.entries(POLICY_CONTENT)) {
    await prisma.policyPage.upsert({
      where: { type: type as keyof typeof POLICY_CONTENT },
      update: {},
      create: {
        type: type as keyof typeof POLICY_CONTENT,
        title: policy.title,
        slug: policy.slug,
        content: policy.content,
        isPublished: true,
      },
    });
  }

  // Google Merchant feed
  const feed = await prisma.googleMerchantFeed.findFirst();
  if (!feed) {
    await prisma.googleMerchantFeed.create({
      data: {
        name: 'Primary Product Feed',
        format: 'XML',
        isActive: true,
        feedUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/feeds/google-merchant`,
      },
    });
  }

  // Products
  for (const p of SAMPLE_PRODUCTS) {
    const brand = await prisma.brand.findUnique({ where: { slug: p.brand } });
    const category = await prisma.category.findUnique({ where: { slug: p.category } });
    if (!brand || !category) continue;

    const stockStatus =
      p.stock > 10 ? 'IN_STOCK' : p.stock > 0 ? 'LOW_STOCK' : 'OUT_OF_STOCK';

    await prisma.product.upsert({
      where: { sku: p.sku },
      update: {},
      create: {
        title: p.title,
        slug: p.slug,
        sku: p.sku,
        brandId: brand.id,
        categoryId: category.id,
        modelNumber: p.modelNumber,
        manufacturerPartNumber: p.mpn,
        upc: p.upc,
        gtin: p.gtin,
        shortDescription: p.title,
        description: `${p.title}. Professional IT hardware for business and enterprise. Authorized distributor product with full manufacturer warranty. ${Object.entries(p.specs).map(([k, v]) => `${k}: ${v}`).join('. ')}.`,
        price: p.price,
        salePrice: p.salePrice,
        cost: p.cost,
        msrp: p.msrp,
        mapPrice: p.mapPrice,
        stockQuantity: p.stock,
        stockStatus,
        warranty: p.warranty,
        shippingEstimateDays: 3,
        returnPolicyLabel: p.returnPolicyLabel || '30_day_return',
        shippingLabel: p.shippingLabel || 'standard',
        googleProductCategory: p.googleProductCategory,
        productType: `${category.name} > ${brand.name}`,
        isActive: true,
        isVisible: true,
        isQuoteOnly: p.isQuoteOnly || false,
        feedEligible: p.feedEligible || false,
        isFeatured: p.isFeatured || false,
        isBestSeller: p.isBestSeller || false,
        isNewArrival: p.isNewArrival || false,
        popularityScore: p.isBestSeller ? 100 : p.isFeatured ? 80 : 50,
        metaTitle: p.title,
        metaDescription: `Buy ${p.title} at TechSource IT Hardware. Fast shipping, business quotes available.`,
        images: {
          create: [{ url: p.image, altText: p.title, isPrimary: true, sortOrder: 0 }],
        },
        specifications: {
          create: Object.entries(p.specs).map(([name, value], i) => ({
            name,
            value,
            sortOrder: i,
          })),
        },
      },
    });
  }

  console.log('✅ Seed completed!');
  console.log(`   Admin login: ${adminEmail} / ${adminPassword}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
