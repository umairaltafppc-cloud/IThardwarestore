import type { Product, Brand, ProductImage } from '@prisma/client';
import { APP_URL, STORE_NAME } from '../utils';

type ProductWithBrand = Product & {
  brand: Brand;
  images: ProductImage[];
  specifications?: Array<{ name: string; value: string }>;
};

export function generateProductSchema(product: ProductWithBrand) {
  const primaryImage = product.images.find((i) => i.isPrimary) || product.images[0];
  const effectivePrice = product.salePrice
    ? Number(product.salePrice)
    : Number(product.price);

  const availabilityMap: Record<string, string> = {
    IN_STOCK: 'https://schema.org/InStock',
    LOW_STOCK: 'https://schema.org/InStock',
    OUT_OF_STOCK: 'https://schema.org/OutOfStock',
    BACKORDER: 'https://schema.org/BackOrder',
    DISCONTINUED: 'https://schema.org/Discontinued',
  };

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    description: product.shortDescription || product.description,
    sku: product.sku,
    mpn: product.manufacturerPartNumber,
    gtin13: product.gtin || product.upc,
    brand: {
      '@type': 'Brand',
      name: product.brand.name,
    },
    image: product.images.map((i) => i.url),
    url: `${APP_URL}/products/${product.slug}`,
    offers: {
      '@type': 'Offer',
      url: `${APP_URL}/products/${product.slug}`,
      priceCurrency: 'USD',
      price: effectivePrice.toFixed(2),
      availability: availabilityMap[product.stockStatus] || 'https://schema.org/OutOfStock',
      itemCondition:
        product.condition === 'NEW'
          ? 'https://schema.org/NewCondition'
          : product.condition === 'REFURBISHED'
            ? 'https://schema.org/RefurbishedCondition'
            : 'https://schema.org/UsedCondition',
      seller: {
        '@type': 'Organization',
        name: STORE_NAME,
      },
    },
    ...(product.specifications?.length
      ? {
          additionalProperty: product.specifications.map((s) => ({
            '@type': 'PropertyValue',
            name: s.name,
            value: s.value,
          })),
        }
      : {}),
  };
}

export function generateBreadcrumbSchema(
  items: Array<{ name: string; url: string }>
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function generateOrganizationSchema(settings?: {
  storeName?: string;
  businessAddress?: string;
  businessCity?: string;
  businessState?: string;
  businessPostalCode?: string;
  businessCountry?: string;
  supportEmail?: string;
  supportPhone?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: settings?.storeName || STORE_NAME,
    url: APP_URL,
    logo: `${APP_URL}/logo.png`,
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: settings?.supportPhone || '+1-800-555-0199',
      contactType: 'customer service',
      email: settings?.supportEmail || 'support@techsource.example.com',
      availableLanguage: 'English',
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: settings?.businessAddress || '123 Technology Drive, Suite 100',
      addressLocality: settings?.businessCity || 'San Jose',
      addressRegion: settings?.businessState || 'CA',
      postalCode: settings?.businessPostalCode || '95110',
      addressCountry: settings?.businessCountry || 'US',
    },
  };
}

export function generateWebsiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: STORE_NAME,
    url: APP_URL,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${APP_URL}/search?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}
