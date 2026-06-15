import prisma from '@/lib/db';
import { APP_URL } from '@/lib/utils';
import { generateValidatedFeed } from '@/lib/google-merchant/compliance';

export default async function GoogleMerchantAdminPage() {
  const feed = await prisma.googleMerchantFeed.findFirst({ where: { isActive: true } });
  const { validCount, excludedCount, errors } = await generateValidatedFeed();

  const feedUrls = {
    xml: `${APP_URL}/api/feeds/google-merchant?format=xml`,
    csv: `${APP_URL}/api/feeds/google-merchant?format=csv`,
    json: `${APP_URL}/api/feeds/google-merchant?format=json`,
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Google Merchant Center</h1>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <p className="text-sm text-slate-500">Valid Products</p>
          <p className="text-3xl font-bold text-green-600">{validCount}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <p className="text-sm text-slate-500">Excluded</p>
          <p className="text-3xl font-bold text-amber-600">{excludedCount}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <p className="text-sm text-slate-500">Errors</p>
          <p className="text-3xl font-bold text-red-600">{errors.length}</p>
        </div>
      </div>

      <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="font-semibold text-slate-900">Feed URLs for Merchant Center</h2>
        <p className="mt-1 text-sm text-slate-500">
          Use these URLs in Google Merchant Center scheduled fetch settings
        </p>
        <dl className="mt-4 space-y-3 text-sm">
          {Object.entries(feedUrls).map(([format, url]) => (
            <div key={format}>
              <dt className="font-medium text-slate-700 uppercase">{format}</dt>
              <dd className="mt-1 break-all rounded bg-slate-50 p-2 font-mono text-xs text-blue-600">
                {url}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mt-8 flex gap-4">
        <form action="/api/admin/feeds/generate" method="POST">
          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Generate &amp; Validate Feed
          </button>
        </form>
        <form action="/api/admin/compliance/check" method="POST">
          <button
            type="submit"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50"
          >
            Run Compliance Check
          </button>
        </form>
      </div>

      {feed?.lastGenerated && (
        <p className="mt-4 text-sm text-slate-500">
          Last generated: {new Date(feed.lastGenerated).toLocaleString()}
        </p>
      )}

      {errors.length > 0 && (
        <div className="mt-8 rounded-xl border border-red-200 bg-red-50 p-6">
          <h2 className="font-semibold text-red-800">Feed Validation Errors</h2>
          <ul className="mt-4 space-y-2 text-sm text-red-700">
            {errors.slice(0, 20).map((err, i) => (
              <li key={i}>{err.message}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
