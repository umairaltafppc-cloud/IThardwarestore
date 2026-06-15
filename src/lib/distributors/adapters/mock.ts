import type {
  DistributorAdapter,
  DistributorProduct,
  DistributorInventory,
  DistributorPricing,
} from '../types';

const MOCK_PRODUCTS: DistributorProduct[] = [
  {
    distributorSku: 'IM-DL7450-001',
    manufacturer: 'Dell',
    brand: 'Dell',
    manufacturerPartNumber: 'DL7450-I7-16-512',
    upc: '884116395234',
    gtin: '0884116395234',
    productTitle: 'Dell Latitude 7450 Business Laptop Intel Core i7 16GB 512GB SSD',
    productDescription:
      'Professional business laptop with Intel Core i7 processor, 16GB DDR5 RAM, 512GB NVMe SSD, 14-inch FHD display, Windows 11 Pro.',
    shortDescription: '14" business laptop with Intel Core i7, 16GB RAM, 512GB SSD',
    category: 'Laptops',
    subcategory: 'Business Laptops',
    specs: { processor: 'Intel Core i7-1365U', ram: '16GB DDR5', storage: '512GB NVMe SSD', display: '14" FHD' },
    cost: 899.99,
    msrp: 1299.99,
    mapPrice: 1099.99,
    stockQuantity: 45,
    warehouseLocation: 'CA-WEST',
    estimatedShippingDays: 2,
    imageUrls: ['https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800'],
    weight: 3.2,
    warranty: '3 Year ProSupport',
    condition: 'NEW',
  },
  {
    distributorSku: 'IM-HP-Z4-002',
    manufacturer: 'HP',
    brand: 'HP',
    manufacturerPartNumber: 'HP-Z4-G5-WORKSTATION',
    upc: '889894923456',
    productTitle: 'HP Z4 G5 Workstation Intel Xeon W5 32GB 1TB SSD',
    productDescription:
      'High-performance workstation for CAD, rendering, and enterprise workloads. Intel Xeon W5, 32GB ECC RAM, 1TB NVMe SSD, NVIDIA RTX A2000.',
    category: 'Desktops',
    subcategory: 'Workstations',
    specs: { processor: 'Intel Xeon W5-2465X', ram: '32GB ECC', storage: '1TB NVMe', gpu: 'NVIDIA RTX A2000' },
    cost: 1899.99,
    msrp: 2499.99,
    mapPrice: 2199.99,
    stockQuantity: 12,
    warehouseLocation: 'TX-CENTRAL',
    estimatedShippingDays: 3,
    imageUrls: ['https://images.unsplash.com/photo-1587831990711-23c104ae255e?w=800'],
    weight: 22.5,
    warranty: '3 Year Onsite',
    condition: 'NEW',
  },
  {
    distributorSku: 'IM-DL-R750-003',
    manufacturer: 'Dell',
    brand: 'Dell',
    manufacturerPartNumber: 'DL-R750-2U-SERVER',
    productTitle: 'Dell PowerEdge R750 2U Rack Server Dual Xeon 64GB',
    productDescription:
      'Enterprise 2U rack server with dual Intel Xeon Scalable processors, 64GB DDR4, 8x 2.5" drive bays, iDRAC9 Enterprise.',
    category: 'Servers',
    specs: { formFactor: '2U Rack', processor: 'Dual Intel Xeon Silver 4314', ram: '64GB DDR4' },
    cost: 4299.99,
    msrp: 5999.99,
    stockQuantity: 8,
    warehouseLocation: 'NJ-EAST',
    estimatedShippingDays: 5,
    imageUrls: ['https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800'],
    weight: 35,
    warranty: '5 Year ProSupport Plus',
    condition: 'NEW',
  },
  {
    distributorSku: 'IM-CSCO-SG350-004',
    manufacturer: 'Cisco',
    brand: 'Cisco',
    manufacturerPartNumber: 'SG350-28-K9-NA',
    productTitle: 'Cisco SG350-28 28-Port Gigabit Managed Switch',
    productDescription:
      '28-port Gigabit Ethernet managed switch with 2 SFP slots. Layer 3 routing, VLAN support, energy-efficient design.',
    category: 'Networking',
    specs: { ports: '28 Gigabit + 2 SFP', type: 'Managed Layer 3' },
    cost: 349.99,
    msrp: 499.99,
    mapPrice: 429.99,
    stockQuantity: 67,
    warehouseLocation: 'CA-WEST',
    estimatedShippingDays: 2,
    imageUrls: ['https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800'],
    weight: 4.5,
    warranty: 'Limited Lifetime',
    condition: 'NEW',
  },
  {
    distributorSku: 'IM-LG-27UP-005',
    manufacturer: 'LG',
    brand: 'LG',
    manufacturerPartNumber: '27UP850-W',
    productTitle: 'LG 27UP850-W 27" 4K UHD USB-C Monitor',
    productDescription:
      '27-inch 4K UHD IPS monitor with USB-C 96W power delivery, HDR10, 99% sRGB color accuracy. Ideal for business and creative work.',
    category: 'Monitors',
    specs: { size: '27"', resolution: '3840x2160', panel: 'IPS', connectivity: 'USB-C, HDMI, DP' },
    cost: 379.99,
    msrp: 549.99,
    mapPrice: 449.99,
    stockQuantity: 34,
    warehouseLocation: 'IL-MIDWEST',
    estimatedShippingDays: 2,
    imageUrls: ['https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800'],
    weight: 14.3,
    warranty: '3 Year Manufacturer',
    condition: 'NEW',
  },
];

export class MockDistributorAdapter implements DistributorAdapter {
  name = 'Mock Distributor';
  slug = 'mock';

  async authenticate(): Promise<void> {
    // Mock auth always succeeds
  }

  async fetchProducts(): Promise<DistributorProduct[]> {
    return MOCK_PRODUCTS;
  }

  async fetchInventory(): Promise<DistributorInventory[]> {
    return MOCK_PRODUCTS.map((p) => ({
      distributorSku: p.distributorSku,
      warehouseLocation: p.warehouseLocation || 'DEFAULT',
      quantity: p.stockQuantity || 0,
    }));
  }

  async fetchPricing(): Promise<DistributorPricing[]> {
    return MOCK_PRODUCTS.map((p) => ({
      distributorSku: p.distributorSku,
      cost: p.cost || 0,
      msrp: p.msrp,
      mapPrice: p.mapPrice,
      currency: 'USD',
    }));
  }
}
