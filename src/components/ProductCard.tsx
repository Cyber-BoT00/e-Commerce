'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Heart, Star, Truck } from 'lucide-react';
import type { Product } from '@/types';

const WISHLIST_KEY = 'shefinds_wishlist';

export default function ProductCard({ product }: { product: Product }) {
  const [liked, setLiked] = useState(false);

  useEffect(() => {
    const sync = () => {
      try {
        const saved: string[] = JSON.parse(localStorage.getItem(WISHLIST_KEY) || '[]');
        setLiked(saved.includes(product.id));
      } catch {
        // ignore storage errors
      }
    };
    sync();
    window.addEventListener('shefinds_wishlist_updated', sync);
    return () => window.removeEventListener('shefinds_wishlist_updated', sync);
  }, [product.id]);

  const toggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const saved: string[] = JSON.parse(localStorage.getItem(WISHLIST_KEY) || '[]');
      const alreadySaved = saved.includes(product.id);
      const next = alreadySaved
        ? saved.filter((id) => id !== product.id)
        : [...saved, product.id];
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
      setLiked(!alreadySaved);
      window.dispatchEvent(new Event('shefinds_wishlist_updated'));
      window.dispatchEvent(
        new CustomEvent('shefinds_toast', {
          detail: {
            text: alreadySaved ? 'Removed from Saved Finds' : 'Saved to Wishlist!',
            type: 'wishlist',
          },
        })
      );
    } catch {
      setLiked((prev) => !prev);
    }
  };

  const firstImage = product.media?.find((m) => m.type === 'image');
  const discount =
    product.compare_at_price && product.compare_at_price > product.base_price
      ? Math.round(
          ((product.compare_at_price - product.base_price) / product.compare_at_price) * 100
        )
      : 0;

  return (
    <Link
      href={`/product/${product.id}`}
      className="group bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:border-[#E89A97]/80 transition-all duration-300 flex flex-col press-scale"
    >
      {/* Product Image */}
      <div className="relative aspect-[4/5] bg-slate-100 overflow-hidden">
        {firstImage ? (
          <img
            src={`/api/media/${firstImage.fileId}`}
            alt={product.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
            No Image
          </div>
        )}

        {/* Discount Pill */}
        {discount > 0 && (
          <span className="absolute top-2.5 left-2.5 bg-[#0F2038] text-white text-[10px] font-extrabold px-2.5 py-0.5 rounded-full shadow-sm">
            -{discount}%
          </span>
        )}

        {/* Wishlist Heart */}
        <button
          type="button"
          onClick={toggleWishlist}
          aria-label={liked ? 'Remove from wishlist' : 'Save to wishlist'}
          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm border border-slate-200/70 flex items-center justify-center shadow-sm hover:scale-110 transition"
        >
          <Heart
            className={`w-4 h-4 transition ${
              liked ? 'fill-rose-500 text-rose-500' : 'text-[#0F2038]'
            }`}
          />
        </button>

        {/* Source Platform Badge */}
        <span className="absolute bottom-2.5 left-2.5 bg-white/92 backdrop-blur-sm text-[#0F2038] text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border border-slate-200/60">
          {product.source_platform}
        </span>
      </div>

      {/* Product Details */}
      <div className="p-3 sm:p-3.5 flex flex-col flex-1 justify-between gap-2">
        <div className="space-y-1">
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#E89A97] truncate">
            {product.brand || product.category}
          </p>
          <h3 className="text-xs sm:text-sm font-bold text-[#0F2038] line-clamp-2 leading-snug group-hover:text-[#1a3152]">
            {product.title}
          </h3>
        </div>

        <div className="space-y-2 pt-1">
          {product.rating_count && product.rating_count > 0 ? (
            <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>{product.rating_avg}</span>
              <span className="text-slate-400">({product.rating_count})</span>
            </div>
          ) : (
            <p className="inline-flex items-center gap-1 text-[10px] text-slate-400 font-medium">
              <Truck className="w-3 h-3 text-[#E89A97]" />
              {product.delivery_estimate || '3–5 day delivery'}
            </p>
          )}

          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-1.5">
              <span className="text-sm sm:text-base font-extrabold text-[#0F2038]">
                ₹{product.base_price}
              </span>
              {product.compare_at_price && product.compare_at_price > product.base_price && (
                <span className="text-[11px] text-slate-400 line-through">
                  ₹{product.compare_at_price}
                </span>
              )}
            </div>
            <span className="text-[10px] sm:text-[11px] font-bold text-[#0F2038] bg-[#E89A97]/25 px-2.5 py-0.5 rounded-lg group-hover:bg-[#0F2038] group-hover:text-white transition">
              View
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}