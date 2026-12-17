import Link from 'next/link';
import { Clock, Tag } from 'lucide-react';
import type { Product } from '@/types';

function getTimeLeft(expiresAt: string) {
  const diff = new Date(expiresAt).getTime() - Date.now();
  if (diff <= 0) return 'Expired';
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  return `${days}d ${hours}h left`;
}

function getPlatformBadge(platform: string) {
  switch (platform) {
    case 'Meesho':
      return 'bg-pink-100 text-pink-700 border-pink-200';
    case 'Amazon':
      return 'bg-amber-100 text-amber-800 border-amber-200';
    case 'Flipkart':
      return 'bg-blue-100 text-blue-700 border-blue-200';
    default:
      return 'bg-emerald-100 text-emerald-700 border-emerald-200';
  }
}

export default function ProductCard({ product }: { product: Product }) {
  const coverImage = product.media?.find((m) => m.type === 'image')?.fileId;
  const discount =
    product.compare_at_price && product.compare_at_price > product.base_price
      ? Math.round(
          ((product.compare_at_price - product.base_price) /
            product.compare_at_price) *
            100
        )
      : 0;

  return (
    <Link
      href={`/product/${product.id}`}
      className="group card-lift block glass-surface border border-white/90 rounded-2xl overflow-hidden shadow-md shadow-slate-200/60"
    >
      <div className="relative aspect-square bg-gradient-to-br from-slate-100 to-indigo-50/50 overflow-hidden">
        {coverImage ? (
          <img
            src={`/api/media/${coverImage}`}
            alt={product.title}
            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 text-xs sm:text-sm gap-1">
            <Tag className="w-5 h-5 sm:w-6 sm:h-6 text-slate-300" />
            <span>No image</span>
          </div>
        )}

        {/* Top-left countdown pill */}
        <span className="absolute top-1.5 left-1.5 sm:top-2.5 sm:left-2.5 inline-flex items-center gap-0.5 sm:gap-1 bg-white/92 backdrop-blur text-amber-700 border border-amber-200 text-[9px] sm:text-[11px] font-bold px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-full shadow-sm">
          <Clock className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-amber-500" />
          {getTimeLeft(product.expires_at)}
        </span>

        {/* Top-right platform badge */}
        <span
          className={`absolute top-1.5 right-1.5 sm:top-2.5 sm:right-2.5 border text-[9px] sm:text-[11px] font-bold px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-full shadow-sm ${getPlatformBadge(
            product.source_platform
          )}`}
        >
          {product.source_platform}
        </span>

        {/* Bottom-left discount badge */}
        {discount > 0 && (
          <span className="absolute bottom-1.5 left-1.5 sm:bottom-2.5 sm:left-2.5 bg-gradient-to-r from-rose-500 to-orange-500 text-white text-[9px] sm:text-[11px] font-extrabold px-2 sm:px-2.5 py-0.5 rounded-full shadow-sm">
            {discount}% OFF
          </span>
        )}
      </div>

      <div className="p-2.5 sm:p-4 space-y-1">
        <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-indigo-500 truncate">
          {product.category}
        </p>
        <h3 className="font-bold text-slate-800 text-xs sm:text-base line-clamp-2 sm:line-clamp-1 group-hover:text-indigo-600 transition leading-snug">
          {product.title}
        </h3>
        <div className="flex items-baseline gap-1.5 sm:gap-2 pt-0.5">
          <span className="text-sm sm:text-lg font-extrabold text-slate-900">
            ₹{product.base_price}
          </span>
          {product.compare_at_price && (
            <span className="text-[10px] sm:text-xs font-medium text-slate-400 line-through">
              ₹{product.compare_at_price}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}