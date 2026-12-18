import Link from 'next/link';
import { Star } from 'lucide-react';
import type { Product } from '@/types';

export default function ProductCard({ product }: { product: Product }) {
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
      className="group bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm hover:shadow-md hover:border-[#E89A97]/70 transition flex flex-col"
    >
      {/* Product Image */}
      <div className="relative aspect-square bg-slate-100 overflow-hidden">
        {firstImage ? (
          <img
            src={`/api/media/${firstImage.fileId}`}
            alt={product.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
            No Image
          </div>
        )}

        {discount > 0 && (
          <span className="absolute top-2.5 left-2.5 bg-[#0F2038] text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
            {discount}% OFF
          </span>
        )}
        <span className="absolute top-2.5 right-2.5 bg-white/95 text-[#0F2038] text-[10px] font-bold px-2 py-0.5 rounded-full border border-slate-200/60">
          {product.source_platform}
        </span>
      </div>

      {/* Product Details */}
      <div className="p-3 sm:p-3.5 flex flex-col flex-1 justify-between gap-2">
        <div className="space-y-1">
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#E89A97] truncate">
            {product.brand || product.category}
          </p>
          <h3 className="text-xs sm:text-sm font-bold text-[#0F2038] line-clamp-2 leading-snug">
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
            <p className="text-[11px] text-slate-400">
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
            <span className="text-[10px] sm:text-[11px] font-bold text-[#0F2038] bg-[#E89A97]/20 px-2 py-0.5 rounded-lg">
              View
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}