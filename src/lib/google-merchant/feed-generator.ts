import type { Product, ProductImage, Brand, Category } from '@prisma/client';
import { APP_URL } from '../utils';

export interface GoogleMerchantItem {
  id: string;
  title: string;
  description: string;
  link: string;
  image_link: string;
  additional_image_link?: string[];
  availability: 'in_stock' | 'out_of_stock' | 'preorder' | 'backorder';
  availability_date?: string;
  price: string;
  sale_price?: string;
  sale_price_effective_date?: string;
  brand: string;
  gtin?: string;
  mpn?: string;
  condition: 'new' | 'refurbished' | 'used';
  product_type?: string;
  google_product_category?: string;
  shipping?: string;
  shipping_label?: string;
  min_handling_time?: number;
  max_handling_time?: number;
  tax?: string;
  identifier_exists: boolean;
  item_group_id?: string;
  color?: string;
  size?: string;
  material?: string;
  energy_efficiency_class?: string;
  return_policy_label?: string;
  custom_label_0?: string;
  custom_label_1?: string;
  custom_label_2?: string;
  custom_label_3?: string;
  custom_label_4?: string;
}

type ProductWithRelations = Product & {
  brand: Brand;
  category: Category;
  images: ProductImage[];
};

export function mapAvailability(
  stockStatus: string
): GoogleMerchantItem['availability'] {
  const map: Record<string, GoogleMerchantItem['availability']> = {
    IN_STOCK: 'in_stock',
    LOW_STOCK: 'in_stock',
    OUT_OF_STOCK: 'out_of_stock',
    BACKORDER: 'backorder',
    DISCONTINUED: 'out_of_stock',
  };
  return map[stockStatus] || 'out_of_stock';
}

export function mapCondition(
  condition: string
): GoogleMerchantItem['condition'] {
  const map: Record<string, GoogleMerchantItem['condition']> = {
    NEW: 'new',
    REFURBISHED: 'refurbished',
    OPEN_BOX: 'refurbished',
    USED: 'used',
  };
  return map[condition] || 'new';
}

export function productToFeedItem(
  product: ProductWithRelations,
  shippingCost = 9.99
): GoogleMerchantItem {
  const primaryImage = product.images.find((i) => i.isPrimary) || product.images[0];
  const additionalImages = product.images
    .filter((i) => i.id !== primaryImage?.id)
    .map((i) => i.url);

  const effectivePrice = product.salePrice
    ? Number(product.salePrice)
    : Number(product.price);

  const item: GoogleMerchantItem = {
    id: product.sku,
    title: product.title.slice(0, 150),
    description: product.description.slice(0, 5000),
    link: `${APP_URL}/products/${product.slug}`,
    image_link: primaryImage?.url || '',
    availability: mapAvailability(product.stockStatus),
    price: `${Number(product.price).toFixed(2)} USD`,
    brand: product.brand.name,
    condition: mapCondition(product.condition),
    identifier_exists: !!(product.gtin || product.upc || product.ean || product.manufacturerPartNumber),
    min_handling_time: product.minHandlingTime,
    max_handling_time: product.maxHandlingTime,
    shipping: `US:::${shippingCost.toFixed(2)} USD`,
  };

  if (additionalImages.length > 0) {
    item.additional_image_link = additionalImages;
  }
  if (product.gtin) item.gtin = product.gtin;
  else if (product.upc) item.gtin = product.upc;
  else if (product.ean) item.gtin = product.ean;
  if (product.manufacturerPartNumber) item.mpn = product.manufacturerPartNumber;
  if (product.salePrice) {
    item.sale_price = `${Number(product.salePrice).toFixed(2)} USD`;
    if (product.salePriceStart && product.salePriceEnd) {
      item.sale_price_effective_date = `${product.salePriceStart.toISOString()}/${product.salePriceEnd.toISOString()}`;
    }
  }
  if (product.googleProductCategory || product.category.googleProductCategory) {
    item.google_product_category =
      product.googleProductCategory || product.category.googleProductCategory || undefined;
  }
  if (product.productType) item.product_type = product.productType;
  if (product.shippingLabel) item.shipping_label = product.shippingLabel;
  if (product.returnPolicyLabel) item.return_policy_label = product.returnPolicyLabel;
  if (product.itemGroupId) item.item_group_id = product.itemGroupId;
  if (product.color) item.color = product.color;
  if (product.size) item.size = product.size;
  if (product.material) item.material = product.material;
  if (product.energyEfficiencyClass)
    item.energy_efficiency_class = product.energyEfficiencyClass;
  if (product.customLabel0) item.custom_label_0 = product.customLabel0;
  if (product.customLabel1) item.custom_label_1 = product.customLabel1;
  if (product.customLabel2) item.custom_label_2 = product.customLabel2;
  if (product.customLabel3) item.custom_label_3 = product.customLabel3;
  if (product.customLabel4) item.custom_label_4 = product.customLabel4;

  return item;
}

export function generateXMLFeed(items: GoogleMerchantItem[]): string {
  const escape = (s: string) =>
    s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const itemXml = items
    .map((item) => {
      const fields = Object.entries(item)
        .filter(([, v]) => v !== undefined && v !== null && v !== '')
        .map(([key, value]) => {
          if (Array.isArray(value)) {
            return value
              .map((v) => `    <${key}>${escape(String(v))}</${key}>`)
              .join('\n');
          }
          return `    <${key}>${escape(String(value))}</${key}>`;
        })
        .join('\n');
      return `  <item>\n${fields}\n  </item>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>TechSource IT Hardware Product Feed</title>
    <link>${APP_URL}</link>
    <description>IT Hardware Product Catalog</description>
${itemXml}
  </channel>
</rss>`;
}

export function generateCSVFeed(items: GoogleMerchantItem[]): string {
  if (items.length === 0) return '';

  const headers = Object.keys(items[0]);
  const rows = items.map((item) =>
    headers
      .map((h) => {
        const val = item[h as keyof GoogleMerchantItem];
        if (Array.isArray(val)) return `"${val.join(',')}"`;
        if (val === undefined || val === null) return '';
        return `"${String(val).replace(/"/g, '""')}"`;
      })
      .join(',')
  );

  return [headers.join(','), ...rows].join('\n');
}
