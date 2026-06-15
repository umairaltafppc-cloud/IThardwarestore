import type { DistributorAdapter } from './types';
import { MockDistributorAdapter } from './adapters/mock';
import { IngramMicroAdapter } from './adapters/ingram-micro';
import { TDSynnexAdapter } from './adapters/td-synnex';
import { MaLabsAdapter } from './adapters/ma-labs';
import { DHAdapter } from './adapters/dh';
import prisma from '../db';
import { decrypt } from '../encryption';

export function createAdapter(
  slug: string,
  credentials?: {
    apiKey?: string | null;
    clientId?: string | null;
    clientSecret?: string | null;
    ftpHost?: string | null;
    ftpUser?: string | null;
    ftpPassword?: string | null;
  },
  testMode = true
): DistributorAdapter {
  const decryptSafe = (val?: string | null) => {
    if (!val) return undefined;
    try {
      return decrypt(val);
    } catch {
      return val;
    }
  };

  switch (slug) {
    case 'mock':
      return new MockDistributorAdapter();
    case 'ingram-micro':
      return new IngramMicroAdapter(
        decryptSafe(credentials?.apiKey),
        decryptSafe(credentials?.clientId),
        decryptSafe(credentials?.clientSecret),
        testMode
      );
    case 'td-synnex':
      return new TDSynnexAdapter(
        decryptSafe(credentials?.apiKey),
        decryptSafe(credentials?.clientId),
        decryptSafe(credentials?.clientSecret),
        testMode
      );
    case 'ma-labs':
      return new MaLabsAdapter(
        decryptSafe(credentials?.apiKey),
        decryptSafe(credentials?.ftpHost),
        decryptSafe(credentials?.ftpUser),
        decryptSafe(credentials?.ftpPassword),
        testMode
      );
    case 'dh':
      return new DHAdapter(
        decryptSafe(credentials?.apiKey),
        decryptSafe(credentials?.clientId),
        decryptSafe(credentials?.clientSecret),
        testMode
      );
    default:
      throw new Error(`Unknown distributor adapter: ${slug}`);
  }
}

export async function getDistributorAdapter(
  distributorId: string
): Promise<DistributorAdapter> {
  const distributor = await prisma.distributor.findUnique({
    where: { id: distributorId },
    include: { credentials: true },
  });

  if (!distributor) throw new Error('Distributor not found');

  return createAdapter(
    distributor.slug,
    distributor.credentials ?? undefined,
    distributor.testMode
  );
}

export const DISTRIBUTOR_SLUGS = [
  'mock',
  'ingram-micro',
  'td-synnex',
  'ma-labs',
  'dh',
] as const;
