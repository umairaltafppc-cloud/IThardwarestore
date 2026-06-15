export interface DistributorProduct {
  distributorSku: string;
  manufacturer?: string;
  brand?: string;
  manufacturerPartNumber?: string;
  upc?: string;
  gtin?: string;
  ean?: string;
  productTitle: string;
  productDescription?: string;
  shortDescription?: string;
  category?: string;
  subcategory?: string;
  specs?: Record<string, string>;
  cost?: number;
  msrp?: number;
  mapPrice?: number;
  stockQuantity?: number;
  warehouseLocation?: string;
  estimatedShippingDays?: number;
  imageUrls?: string[];
  weight?: number;
  dimensions?: { length?: number; width?: number; height?: number; unit?: string };
  warranty?: string;
  condition?: string;
  discontinuedStatus?: boolean;
}

export interface DistributorInventory {
  distributorSku: string;
  warehouseLocation: string;
  quantity: number;
  reservedQuantity?: number;
}

export interface DistributorPricing {
  distributorSku: string;
  cost: number;
  msrp?: number;
  mapPrice?: number;
  currency?: string;
}

export interface DistributorImage {
  distributorSku: string;
  imageUrls: string[];
}

export interface DistributorOrderStatus {
  orderId: string;
  status: string;
  trackingNumber?: string;
}

export interface DistributorOrderRequest {
  items: Array<{ distributorSku: string; quantity: number }>;
  shippingAddress: Record<string, string>;
  poNumber?: string;
}

export interface DistributorOrderResponse {
  success: boolean;
  orderId?: string;
  message?: string;
}

export interface DistributorAdapter {
  name: string;
  slug: string;
  authenticate(): Promise<void>;
  fetchProducts(): Promise<DistributorProduct[]>;
  fetchInventory(): Promise<DistributorInventory[]>;
  fetchPricing(): Promise<DistributorPricing[]>;
  fetchImages?(): Promise<DistributorImage[]>;
  fetchOrderStatus?(orderId: string): Promise<DistributorOrderStatus>;
  placeOrder?(request: DistributorOrderRequest): Promise<DistributorOrderResponse>;
}

export interface SyncResult {
  productsImported: number;
  productsUpdated: number;
  productsSkipped: number;
  productsErrored: number;
  inventoryUpdates: number;
  pricingUpdates: number;
  errors: string[];
}
