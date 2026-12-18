'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { X, Heart, Trash2, ArrowRight, ShoppingBag } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { Product } from '@/types';

const WISHLIST_KEY = 'shefinds_wishlist';

export default function WishlistDrawer({
  isOpen,
  onCloseAction,
}: {
  isOpen: boolean;
  onCloseAction: () => void;
}) {
  const [savedProducts, setSavedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  const loadWishlist = async () => {
    let ids: string[] = [];
    try {
      ids = JSON.parse(localStorage.getItem(WISHLIST_KEY) || '[]');
    } catch {
      ids = [];
    }

    if (ids.length === 0) {
      setSavedProducts([]);
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { data } = await supabase
        .from('products')
        .select('*')
        .in('id', ids)
        .eq('is_active', true);
      setSavedProducts((data as Product[]) || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) loadWishlist();
  }, [isOpen]);

  const removeSaved = (productId: string) => {
    try {
      const saved: string[] = JSON.parse(localStorage.getItem(WISHLIST_KEY) || '[]');
      const next = saved.filter((id) => id !== productId);
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event('shefinds_wishlist_updated'));
    } catch {
      // ignore storage errors
    }
    setSavedProducts((prev) => prev.filter((p) => p.id !== productId));
  };

  const clearAll = () => {
    try {
      localStorage.setItem(WISHLIST_KEY, '[]');
      window.dispatchEvent(new Event('shefinds_wishlist_updated'));
    } catch {
      // ignore storage errors
    }
    setSavedProducts([]);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      {/* Frosted Backdrop */}
      <div
        className="absolute inset-0 bg-[#0F2038]/40 backdrop-blur-sm"
        onClick={onCloseAction}
      />

      {/* Drawer Panel */}
      <aside className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col z-10">
        <div className="px-5 py-4 border-b border-slate-200/80 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 fill-rose-500 text-rose-500" />
            <h2 className="font-display text-lg font-bold text-[#0F2038]">Saved Finds</h2>
            <span className="text-xs font-bold bg-[#E89A97]/20 text-[#0F2038] px-2 py-0.5 rounded-full">
              {savedProducts.length}
            </span>
          </div>
          <button
            type="button"
            onClick={onCloseAction}
            className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 transition press-scale"
            aria-label="Close wishlist"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {loading ? (
            <div className="space-y-3 animate-pulse">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-20 rounded-2xl bg-slate-100" />
              ))}
            </div>
          ) : savedProducts.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-3 py-12">
              <div className="w-16 h-16 rounded-full bg-[#E89A97]/15 flex items-center justify-center">
                <Heart className="w-7 h-7 text-[#0F2038]" />
              </div>
              <p className="font-display text-lg font-bold text-[#0F2038]">No saved items yet</p>
              <p className="text-xs text-slate-500 max-w-xs">
                Tap the heart icon on any product to save it here for later.
              </p>
              <button
                type="button"
                onClick={onCloseAction}
                className="px-5 py-2.5 rounded-xl bg-[#0F2038] text-white text-xs font-bold press-scale inline-flex items-center gap-1.5"
              >
                <ShoppingBag className="w-3.5 h-3.5 text-[#E89A97]" />
                Explore Deals
              </button>
            </div>
          ) : (
            savedProducts.map((product) => {
              const firstImg = product.media?.find((m) => m.type === 'image');
              return (
                <div
                  key={product.id}
                  className="flex gap-3 p-3 rounded-2xl border border-slate-200/80 bg-white shadow-sm"
                >
                  <Link
                    href={`/product/${product.id}`}
                    onClick={onCloseAction}
                    className="w-18 h-18 rounded-xl overflow-hidden bg-slate-100 shrink-0"
                  >
                    {firstImg ? (
                      <img
                        src={`/api/media/${firstImg.fileId}`}
                        alt={product.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[10px] text-slate-400">
                        No Img
                      </div>
                    )}
                  </Link>

                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-1">
                    <Link href={`/product/${product.id}`} onClick={onCloseAction}>
                      <p className="text-xs font-bold text-[#0F2038] line-clamp-2 hover:underline">
                        {product.title}
                      </p>
                    </Link>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-extrabold text-[#0F2038]">
                        ₹{product.base_price}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <Link
                          href={`/product/${product.id}`}
                          onClick={onCloseAction}
                          className="inline-flex items-center gap-1 text-[10px] font-bold bg-[#0F2038] text-white px-2.5 py-1.5 rounded-lg"
                        >
                          View <ArrowRight className="w-3 h-3 text-[#E89A97]" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeSaved(product.id)}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition"
                          aria-label="Remove saved item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {savedProducts.length > 0 && (
          <div className="p-4 border-t border-slate-200/80 bg-white">
            <button
              type="button"
              onClick={clearAll}
              className="w-full py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:text-rose-600 hover:border-rose-200 text-xs font-bold transition"
            >
              Clear All Saved Items
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}