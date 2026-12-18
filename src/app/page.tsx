import { Suspense } from 'react';
import { connection } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import HomeClient from '@/components/HomeClient';
import type { Product } from '@/types';

async function HomeContent() {
  await connection();
  const supabase = await createClient();
  const { data: products, error } = await supabase
    .from('products')
    .select('*')
    .eq('is_active', true)
    .gt('expires_at', new Date().toISOString())
    .order('created_at', { ascending: false });

  if (error) {
    return (
      <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-2xl p-4 text-sm">
        Could not load products yet: {error.message}
      </div>
    );
  }

  return <HomeClient products={(products as Product[]) || []} />;
}

function HomeSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="h-9 rounded-2xl bg-slate-200/80" />
      <div className="h-64 sm:h-80 rounded-3xl bg-slate-200/80" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-20 rounded-2xl bg-slate-200/70" />
        ))}
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="rounded-2xl overflow-hidden bg-white border border-slate-200/70">
            <div className="aspect-[4/5] bg-slate-200/80" />
            <div className="p-3 space-y-2">
              <div className="h-3 w-1/3 bg-slate-200 rounded" />
              <div className="h-4 w-5/6 bg-slate-200 rounded" />
              <div className="h-4 w-1/2 bg-slate-200 rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <HomeContent />
    </Suspense>
  );
}