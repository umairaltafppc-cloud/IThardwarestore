import type { DistributorProduct } from '../types';

export async function importProductsFromCSV(
  csvContent: string
): Promise<DistributorProduct[]> {
  const lines = csvContent.trim().split('\n');
  if (lines.length < 2) return [];

  const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
  const products: DistributorProduct[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    if (values.length < headers.length) continue;

    const row: Record<string, string> = {};
    headers.forEach((h, idx) => {
      row[h] = values[idx]?.trim() || '';
    });

    products.push({
      distributorSku: row['sku'] || row['distributor_sku'] || `CSV-${i}`,
      manufacturer: row['manufacturer'],
      brand: row['brand'] || row['manufacturer'],
      manufacturerPartNumber: row['mpn'] || row['manufacturer_part_number'],
      upc: row['upc'],
      gtin: row['gtin'],
      ean: row['ean'],
      productTitle: row['title'] || row['product_title'] || 'Untitled Product',
      productDescription: row['description'] || row['product_description'],
      shortDescription: row['short_description'],
      category: row['category'],
      subcategory: row['subcategory'],
      cost: parseFloat(row['cost'] || '0') || undefined,
      msrp: parseFloat(row['msrp'] || '0') || undefined,
      mapPrice: parseFloat(row['map_price'] || '0') || undefined,
      stockQuantity: parseInt(row['stock'] || row['stock_quantity'] || '0', 10) || 0,
      warehouseLocation: row['warehouse'] || row['warehouse_location'],
      estimatedShippingDays: parseInt(row['shipping_days'] || '3', 10),
      imageUrls: row['image_url'] ? [row['image_url']] : row['image_urls']?.split('|'),
      weight: parseFloat(row['weight'] || '0') || undefined,
      warranty: row['warranty'],
      condition: row['condition'] || 'NEW',
    });
  }

  return products;
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (const char of line) {
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current);
  return result;
}

export class FTPImporter {
  constructor(
    private host: string,
    private user: string,
    private password: string,
    private remotePath: string
  ) {}

  async downloadCatalog(): Promise<string> {
    // Placeholder for FTP/SFTP catalog download
    // In production: use basic-ftp or ssh2-sftp-client
    throw new Error(
      `FTP import from ${this.host}${this.remotePath} requires FTP client configuration`
    );
  }

  async importProducts(): Promise<DistributorProduct[]> {
    const csvContent = await this.downloadCatalog();
    return importProductsFromCSV(csvContent);
  }
}
