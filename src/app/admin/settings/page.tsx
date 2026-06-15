import prisma from '@/lib/db';

export default async function AdminSettingsPage() {
  const settings = await prisma.storeSettings.findFirst();

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Store Settings</h1>
      <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6">
        <dl className="grid gap-4 sm:grid-cols-2">
          <div><dt className="text-sm text-slate-500">Store Name</dt><dd className="font-medium">{settings?.storeName}</dd></div>
          <div><dt className="text-sm text-slate-500">Support Email</dt><dd className="font-medium">{settings?.supportEmail}</dd></div>
          <div><dt className="text-sm text-slate-500">Support Phone</dt><dd className="font-medium">{settings?.supportPhone}</dd></div>
          <div><dt className="text-sm text-slate-500">Business Address</dt><dd className="font-medium">{settings?.businessAddress}, {settings?.businessCity}, {settings?.businessState} {settings?.businessPostalCode}</dd></div>
          <div><dt className="text-sm text-slate-500">Tax Rate</dt><dd className="font-medium">{settings ? Number(settings.taxRate) * 100 : 0}%</dd></div>
          <div><dt className="text-sm text-slate-500">Default Shipping</dt><dd className="font-medium">${settings ? Number(settings.defaultShippingCost) : 0}</dd></div>
          <div><dt className="text-sm text-slate-500">Free Shipping Threshold</dt><dd className="font-medium">${settings?.freeShippingThreshold ? Number(settings.freeShippingThreshold) : 0}</dd></div>
          <div><dt className="text-sm text-slate-500">Global Markup</dt><dd className="font-medium">{settings ? Number(settings.globalMarkup) : 0}%</dd></div>
          <div><dt className="text-sm text-slate-500">Stripe Enabled</dt><dd className="font-medium">{settings?.stripeEnabled ? 'Yes' : 'No'}</dd></div>
          <div><dt className="text-sm text-slate-500">Business Hours</dt><dd className="font-medium">{settings?.businessHours}</dd></div>
        </dl>
      </div>
    </div>
  );
}
