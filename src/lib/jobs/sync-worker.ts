import prisma from '../db';
import { syncDistributor } from '../distributors/sync';

/**
 * Background job runner for distributor sync tasks.
 * In production, use a job queue (BullMQ, Inngest, or AWS SQS) to run these on a schedule.
 */
export async function runScheduledSyncs(): Promise<void> {
  const distributors = await prisma.distributor.findMany({
    where: { isActive: true },
  });

  for (const distributor of distributors) {
    try {
      console.log(`[Sync] Starting sync for ${distributor.name}`);
      const result = await syncDistributor(distributor.id, 'scheduled-job');
      console.log(`[Sync] ${distributor.name}: imported=${result.productsImported}, updated=${result.productsUpdated}`);
    } catch (err) {
      console.error(`[Sync] Failed for ${distributor.name}:`, err);
    }
  }
}

export async function runFeedGeneration(): Promise<void> {
  const { generateValidatedFeed } = await import('../google-merchant/compliance');
  const { items, validCount, errors } = await generateValidatedFeed();

  let feed = await prisma.googleMerchantFeed.findFirst({ where: { isActive: true } });
  if (!feed) return;

  await prisma.googleMerchantFeed.update({
    where: { id: feed.id },
    data: {
      lastGenerated: new Date(),
      productCount: validCount,
      errorCount: errors.length,
    },
  });

  console.log(`[Feed] Generated feed with ${items.length} products`);
}

// CLI entry point: npx tsx src/lib/jobs/sync-worker.ts
if (require.main === module) {
  runScheduledSyncs()
    .then(() => runFeedGeneration())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
