import { Suspense } from 'react';
import { connection } from 'next/server';
import { Flame, Truck, ShieldCheck, Clock } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import ProductCard from '@/components/ProductCard';
import type { Product } from '@/types';

async function ActiveDealsGrid() {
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
      <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-2xl p-3.5 sm:p-4 text-xs sm:text-sm">
        Could not load products yet: {error.message}
      </div>
    );
  }

  if (!products || products.length === 0) {
    return (
      <div className="glass-surface border border-white/80 rounded-2xl sm:rounded-3xl p-8 sm:p-12 text-center shadow-sm">
        <p className="text-slate-700 font-semibold text-sm sm:text-base">
          No active products right now.
        </p>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Check back soon for fresh drops!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3 sm:space-y-4">
      <div className="flex items-center justify-end">
        <span className="text-[11px] sm:text-xs font-bold bg-indigo-100 text-indigo-700 px-2.5 sm:px-3 py-1 rounded-full">
          {products.length} Live
        </span>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
        {(products as Product[]).map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="space-y-6 sm:space-y-8 pb-8 sm:pb-12">
      {/* Colorful Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-r from-indigo-600 via-purple-600 to-rose-500 text-white p-5 sm:p-10 shadow-xl shadow-indigo-200/70">
        <div className="absolute -top-10 -right-10 w-40 h-40 sm:w-48 sm:h-48 rounded-full bg-white/15 blur-2xl" />
        <div className="absolute -bottom-10 -left-10 w-40 h-40 sm:w-48 sm:h-48 rounded-full bg-amber-300/20 blur-2xl" />

        <div className="relative max-w-2xl space-y-3 sm:space-y-4">
          <span className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur border border-white/30 text-[11px] sm:text-xs font-bold px-2.5 sm:px-3 py-1 rounded-full">
            <Flame className="w-3.5 h-3.5 text-amber-200" />
            Handpicked Daily Deals
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            Best Finds from Meesho, Amazon & Flipkart
          </h1>
          <p className="text-indigo-50 text-xs sm:text-base max-w-xl leading-relaxed">
            Fresh trending products added regularly with limited-time countdown timers. Order easily via UPI or Cash on Delivery.
          </p>

          <div className="flex flex-wrap gap-2 pt-1 text-[11px] sm:text-xs font-semibold">
            <span className="inline-flex items-center gap-1 bg-white/15 px-2.5 sm:px-3 py-1.5 rounded-xl">
              <Clock className="w-3.5 h-3.5 text-amber-200" /> Limited-Time
            </span>
            <span className="inline-flex items-center gap-1 bg-white/15 px-2.5 sm:px-3 py-1.5 rounded-xl">
              <Truck className="w-3.5 h-3.5 text-emerald-200" /> Fast Delivery
            </span>
            <span className="inline-flex items-center gap-1 bg-white/15 px-2.5 sm:px-3 py-1.5 rounded-xl">
              <ShieldCheck className="w-3.5 h-3.5 text-sky-200" /> UPI & COD
            </span>
          </div>
        </div>
      </section>

      {/* Active Deals Section */}
      <section className="space-y-3 sm:space-y-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">Active Deals</h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Grab these curated picks before their timer runs out.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="glass-surface border border-white/80 rounded-2xl sm:rounded-3xl p-8 sm:p-12 text-center text-slate-500 text-xs sm:text-sm">
              Loading active deals...
            </div>
          }
        >
          <ActiveDealsGrid />
        </Suspense>
      </section>
    </div>
  );
}