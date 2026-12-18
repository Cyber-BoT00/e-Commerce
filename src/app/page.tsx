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

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="bg-white border border-slate-200/80 rounded-3xl p-10 text-center text-slate-500 text-sm">
          Loading SheFinds deals...
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}