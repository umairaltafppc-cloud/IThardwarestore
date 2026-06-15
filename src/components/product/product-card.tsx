import { cn, formatPrice, getStockStatusColor, getStockStatusLabel } from '@/lib/utils';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ShoppingCart, FileText } from 'lucide-react';

interface ProductCardProps {
  product: {
    id: string;
    title: string;
    slug: string;
    sku: string;
    price: number | string | { toString(): string };
    salePrice?: number | string | { toString(): string } | null;
    stockStatus: string;
    shippingEstimateDays?: number;
    isQuoteOnly?: boolean;
    brand: { name: string };
    images: Array<{ url: string; altText?: string | null }>;
  };
}

export function ProductCard({ product }: ProductCardProps) {
  const image = product.images[0];
  const price = Number(product.price);
  const salePrice = product.salePrice ? Number(product.salePrice) : null;

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
      <Link href={`/products/${product.slug}`} className="relative aspect-square overflow-hidden bg-slate-50">
        {image ? (
          <Image
            src={image.url}
            alt={image.altText || product.title}
            fill
            className="object-contain p-4 transition-transform group-hover:scale-105"
            sizes="(max-width: 768px) 50vw, 25vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-slate-400 text-sm">
            No image
          </div>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-medium text-blue-600 uppercase tracking-wide">
          {product.brand.name}
        </p>
        <Link href={`/products/${product.slug}`}>
          <h3 className="mt-1 line-clamp-2 text-sm font-semibold text-slate-900 hover:text-blue-600">
            {product.title}
          </h3>
        </Link>
        <p className="mt-1 text-xs text-slate-500">SKU: {product.sku}</p>
        <div className="mt-2 flex items-baseline gap-2">
          {product.isQuoteOnly ? (
            <span className="text-sm font-semibold text-slate-700">Request Quote</span>
          ) : salePrice ? (
            <>
              <span className="text-lg font-bold text-slate-900">{formatPrice(salePrice)}</span>
              <span className="text-sm text-slate-400 line-through">{formatPrice(price)}</span>
            </>
          ) : (
            <span className="text-lg font-bold text-slate-900">{formatPrice(price)}</span>
          )}
        </div>
        <div className="mt-2 flex items-center justify-between">
          <span
            className={cn(
              'rounded-full px-2 py-0.5 text-xs font-medium',
              getStockStatusColor(product.stockStatus)
            )}
          >
            {getStockStatusLabel(product.stockStatus)}
          </span>
          {product.shippingEstimateDays && (
            <span className="text-xs text-slate-500">
              Ships in {product.shippingEstimateDays} days
            </span>
          )}
        </div>
        <div className="mt-auto pt-3">
          {product.isQuoteOnly ? (
            <Button variant="outline" size="sm" className="w-full" asChild>
              <Link href={`/quote?product=${product.slug}`}>
                <FileText className="h-4 w-4" />
                Request Quote
              </Link>
            </Button>
          ) : product.stockStatus !== 'OUT_OF_STOCK' ? (
            <Button size="sm" className="w-full" asChild>
              <Link href={`/products/${product.slug}`}>
                <ShoppingCart className="h-4 w-4" />
                Add to Cart
              </Link>
            </Button>
          ) : (
            <Button variant="outline" size="sm" className="w-full" disabled>
              Out of Stock
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
