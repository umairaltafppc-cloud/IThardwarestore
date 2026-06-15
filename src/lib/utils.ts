import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(amount: number | string | { toString(): string }, currency = 'USD'): string {
  const num = typeof amount === 'number' ? amount : parseFloat(String(amount));
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(num);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function generateOrderNumber(): string {
  const date = new Date();
  const prefix = `ORD-${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}`;
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${prefix}-${random}`;
}

export function generateQuoteNumber(): string {
  const date = new Date();
  const prefix = `QT-${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}`;
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${prefix}-${random}`;
}

export function getStockStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    IN_STOCK: 'In Stock',
    LOW_STOCK: 'Low Stock',
    OUT_OF_STOCK: 'Out of Stock',
    BACKORDER: 'Backorder Available',
    DISCONTINUED: 'Discontinued',
  };
  return labels[status] || status;
}

export function getStockStatusColor(status: string): string {
  const colors: Record<string, string> = {
    IN_STOCK: 'text-green-600 bg-green-50',
    LOW_STOCK: 'text-amber-600 bg-amber-50',
    OUT_OF_STOCK: 'text-red-600 bg-red-50',
    BACKORDER: 'text-blue-600 bg-blue-50',
    DISCONTINUED: 'text-gray-600 bg-gray-50',
  };
  return colors[status] || 'text-gray-600 bg-gray-50';
}

export function truncate(text: string, length: number): string {
  if (text.length <= length) return text;
  return text.slice(0, length).trim() + '…';
}

export const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
export const STORE_NAME = process.env.NEXT_PUBLIC_STORE_NAME || 'TechSource IT Hardware';
