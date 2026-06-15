import type { DistributorAdapter } from '../types';

export class IngramMicroAdapter implements DistributorAdapter {
  name = 'Ingram Micro';
  slug = 'ingram-micro';

  constructor(
    private apiKey?: string,
    private clientId?: string,
    private clientSecret?: string,
    private testMode = true
  ) {}

  async authenticate(): Promise<void> {
    if (!this.apiKey && !this.clientId) {
      throw new Error('Ingram Micro credentials not configured');
    }
    // Placeholder: OAuth2 token exchange with Ingram Micro API
    // POST https://api.ingrammicro.com/oauth/oauth30/token
  }

  async fetchProducts() {
    // Placeholder: GET /resellers/v6/catalog
    return [];
  }

  async fetchInventory() {
    // Placeholder: GET /resellers/v6/catalog/priceandavailability
    return [];
  }

  async fetchPricing() {
    return [];
  }

  async placeOrder() {
    return {
      success: false,
      message: 'Ingram Micro order API integration pending configuration',
    };
  }
}
