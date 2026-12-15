import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { AdminNav } from '@/components/admin/nav';
import { getStats } from '@/components/admin/server';
import { getMe } from '@/lib/server';

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: ReactNode }) {
  // Ruxsatni har bir sahifa o'zi tekshiradi (requireAdmin): layout sahifalar orasida qayta ishlamaydi.
  const me = await getMe();
  if (!me) return children;
  // loading.tsx tufayli sahifadagi notFound() javob 200 bilan ketgandan keyin ishlaydi, shu yerdagisi esa haqiqiy 404 beradi.
  if (me.role !== 'admin') notFound();
  const s = await getStats();
  return (
    <div className="wrap grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-5 pt-5 lg:grid-cols-[13rem_minmax(0,1fr)] lg:pt-8">
      <AdminNav waiting={{ listings: s.pending, reports: s.openReports, verifications: s.pendingVerifications, leads: s.newLeads }} />
      <div>{children}</div>
    </div>
  );
}
