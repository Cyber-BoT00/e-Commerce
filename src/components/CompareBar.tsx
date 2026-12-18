'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Scale, X, ArrowRight } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { Product } from '@/types';

const COMPARE_KEY = 'shefinds_compare';

export default function CompareBar() {
  const [products, setProducts] = useState<Product[]>([]);
  const [modalOpen, setModalOpen] = useState(false);

  const loadCompare = async () => {
    let ids: string[] = [];
    try {
      ids = JSON.parse(localStorage.getItem(COMPARE_KEY) || '[]');
    } catch {
      ids = [];
    }
    if (!Array.isArray(ids) || ids.length === 0) {
      setProducts([]);
      return;
    }
    const supabase = createClient();
    const { data } = await supabase
      .from('products')
      .select('*')
      .in('id', ids.slice(0, 3))
      .eq('is_active', true);
    setProducts((data as Product[]) || []);
  };

  useEffect(() => {
    loadCompare();
    window.addEventListener('shefinds_compare_updated', loadCompare);
    return () => window.removeEventListener('shefinds_compare_updated', loadCompare);
  }, []);

  const clearCompare = () => {
    localStorage.setItem(COMPARE_KEY, '[]');
    setProducts([]);
    setModalOpen(false);
    window.dispatchEvent(new Event('shefinds_compare_updated'));
  };

  if (products.length === 0) return null;

  return (
    <>
      <div className="fixed bottom-16 md:bottom-4 left-4 z-40 bg-[#0F2038] text-white rounded-full px-4 py-2 shadow-xl border border-[#E89A97]/40 flex items-center gap-3 text-xs font-bold">
        <Scale className="w-4 h-4 text-[#E89A97]" />
        <span>Compare ({products.length}/3)</span>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="bg-[#E89A97] text-[#0F2038] px-2.5 py-1 rounded-full font-extrabold"
        >
          View
        </button>
        <button
          type="button"
          onClick={clearCompare}
          aria-label="Clear compare list"
          className="text-slate-300 hover:text-white"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-[#0F2038]/50 backdrop-blur-sm"
            onClick={() => setModalOpen(false)}
          />
          <div className="relative z-10 w-full max-w-3xl bg-white rounded-3xl shadow-2xl p-5 sm:p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#0F2038] flex items-center gap-2">
                <Scale className="w-5 h-5 text-[#E89A97]" />
                Compare Products
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close compare modal"
                className="p-2 rounded-xl hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {products.map((p) => {
                const img = p.media?.find((m) => m.type === 'image');
                const discount =
                  p.compare_at_price && p.compare_at_price > p.base_price
                    ? Math.round(((p.compare_at_price - p.base_price) / p.compare_at_price) * 100)
                    : 0;
                return (
                  <div
                    key={p.id}
                    className="border border-slate-200 rounded-2xl p-3 space-y-2.5 flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="aspect-[4/3] rounded-xl overflow-hidden bg-slate-100">
                        {img && (
                          <img
                            src={`/api/media/${img.fileId}`}
                            alt={p.title}
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                      <p className="text-xs font-bold text-[#0F2038] line-clamp-2">{p.title}</p>
                      <p className="text-base font-extrabold text-[#0F2038]">
                        ₹{p.base_price}{' '}
                        {discount > 0 && (
                          <span className="text-[11px] font-bold text-emerald-700">
                            ({discount}% off)
                          </span>
                        )}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Platform: <strong>{p.source_platform}</strong>
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Delivery: <strong>{p.delivery_estimate || '3–7 days'}</strong>
                      </p>
                    </div>
                    <Link
                      href={`/product/${p.id}`}
                      onClick={() => setModalOpen(false)}
                      className="inline-flex items-center justify-center gap-1 py-2 rounded-xl bg-[#0F2038] text-white text-xs font-bold"
                    >
                      View <ArrowRight className="w-3 h-3 text-[#E89A97]" />
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}