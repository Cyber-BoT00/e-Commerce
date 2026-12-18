'use client';

import { useEffect, useState } from 'react';
import { History } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import ProductCard from '@/components/ProductCard';
import type { Product } from '@/types';

const RECENT_KEY = 'shefinds_recent';

export default function RecentlyViewed() {
  const [recentProducts, setRecentProducts] = useState<Product[]>([]);

  useEffect(() => {
    const loadRecent = async () => {
      let ids: string[] = [];
      try {
        ids = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
      } catch {
        ids = [];
      }

      if (!Array.isArray(ids) || ids.length === 0) return;

      const supabase = createClient();
      const { data } = await supabase
        .from('products')
        .select('*')
        .in('id', ids.slice(0, 4))
        .eq('is_active', true);

      if (data && data.length > 0) {
        // Keep the most recently viewed order
        const ordered = ids
          .map((id) => (data as Product[]).find((p) => p.id === id))
          .filter((p): p is Product => Boolean(p));
        setRecentProducts(ordered.slice(0, 4));
      }
    };

    loadRecent();
  }, []);

  if (recentProducts.length === 0) return null;

  return (
    <section className="space-y-4">
      <div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F2038] flex items-center gap-2">
          <History className="w-5 h-5 text-[#E89A97]" />
          Recently Viewed
        </h2>
        <p className="text-xs sm:text-sm text-slate-500">
          Pick up right where you left off.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
        {recentProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}