'use client';

import { useState } from 'react';
import {
  ShoppingBag,
  Truck,
  RotateCcw,
  ShieldCheck,
  Check,
  Star,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import ProductReviews from '@/components/ProductReviews';
import type { Product, ProductVariant } from '@/types';

export default function ProductDetailClient({ product }: { product: Product }) {
  const { addItem, setIsOpen } = useCart();
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(
    product.variants && product.variants.length > 0 ? product.variants[0] : null
  );

  const activePrice = selectedVariant ? selectedVariant.price : product.base_price;
  const activeMrp = selectedVariant?.compareAt ?? product.compare_at_price;
  const discount =
    activeMrp && activeMrp > activePrice
      ? Math.round(((activeMrp - activePrice) / activeMrp) * 100)
      : 0;

  const mediaList = product.media || [];
  const activeMedia = mediaList[selectedImageIdx];

  const handleAddToCart = () => {
    addItem({
      productId: product.id,
      title: selectedVariant ? `${product.title} (${selectedVariant.label})` : product.title,
      price: activePrice,
      qty: 1,
      imageId: mediaList.find((m) => m.type === 'image')?.fileId,
    } as any);
    setIsOpen(true);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Main Product Card */}
      <div className="glass-surface border border-white/80 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-md grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Media Gallery */}
        <div className="space-y-3">
          <div className="aspect-square rounded-2xl overflow-hidden bg-slate-100">
            {activeMedia ? (
              activeMedia.type === 'video' ? (
                <video
                  src={`/api/media/${activeMedia.fileId}`}
                  controls
                  className="w-full h-full object-cover"
                />
              ) : (
                <img
                  src={`/api/media/${activeMedia.fileId}`}
                  alt={product.title}
                  className="w-full h-full object-cover"
                />
              )
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm">
                No image available
              </div>
            )}
          </div>

          {mediaList.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {mediaList.map((m, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition ${
                    idx === selectedImageIdx ? 'border-[#0F2038]' : 'border-transparent'
                  }`}
                >
                  <img
                    src={`/api/media/${m.fileId}`}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info & Variant Selection */}
        <div className="space-y-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <span className="text-[#E89A97] uppercase tracking-wider">
                {product.brand || product.category}
              </span>
              <span className="bg-slate-100 text-[#0F2038] px-2 py-0.5 rounded-full">
                {product.source_platform}
              </span>
              {product.rating_count && product.rating_count > 0 ? (
                <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  {product.rating_avg} ({product.rating_count})
                </span>
              ) : null}
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#0F2038] leading-snug">
              {product.title}
            </h1>
          </div>

          {/* Dynamic Price */}
          <div className="flex items-baseline gap-2.5">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#0F2038]">
              ₹{activePrice}
            </span>
            {activeMrp && activeMrp > activePrice && (
              <>
                <span className="text-sm sm:text-base text-slate-400 line-through">
                  ₹{activeMrp}
                </span>
                <span className="text-xs font-extrabold bg-[#E89A97]/25 text-[#0F2038] px-2 py-0.5 rounded-full">
                  {discount}% OFF
                </span>
              </>
            )}
          </div>

          {/* Variant Selector */}
          {product.variants && product.variants.length > 0 && (
            <div className="space-y-2 pt-1">
              <p className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                Select Option
              </p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => {
                  const isActive = selectedVariant?.id === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariant(v)}
                      className={`px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-bold transition ${
                        isActive
                          ? 'bg-[#0F2038] text-white border-[#0F2038] shadow-sm'
                          : 'bg-white text-[#0F2038] border-slate-200 hover:border-[#E89A97]'
                      }`}
                    >
                      <span>{v.label}</span>
                      <span className={`ml-1.5 text-[11px] ${isActive ? 'text-[#E89A97]' : 'text-slate-500'}`}>
                        ₹{v.price}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Add to Cart */}
          <button
            onClick={handleAddToCart}
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-[#0F2038] text-white font-bold shadow-lg shadow-slate-300/60 hover:bg-[#1a3152] transition"
          >
            <ShoppingBag className="w-5 h-5 text-[#E89A97]" />
            Add to Cart · ₹{activePrice}
          </button>

          {/* Trust & Delivery Strip */}
          <div className="grid grid-cols-3 gap-2 pt-1">
            <div className="bg-slate-50 border border-slate-100 rounded-xl p-2.5 text-center space-y-1">
              <Truck className="w-4 h-4 mx-auto text-[#0F2038]" />
              <p className="text-[10px] font-bold text-slate-600 leading-tight">
                {product.delivery_estimate || '3-5 days'}
              </p>
            </div>
            <div className="bg-slate-50 border border-slate-100 rounded-xl p-2.5 text-center space-y-1">
              <RotateCcw className="w-4 h-4 mx-auto text-[#0F2038]" />
              <p className="text-[10px] font-bold text-slate-600 leading-tight">
                {product.return_policy || '7-day return'}
              </p>
            </div>
            <div className="bg-slate-50 border border-slate-100 rounded-xl p-2.5 text-center space-y-1">
              <ShieldCheck className="w-4 h-4 mx-auto text-[#0F2038]" />
              <p className="text-[10px] font-bold text-slate-600 leading-tight">
                {product.warranty || 'COD & UPI'}
              </p>
            </div>
          </div>

          {/* Highlights */}
          {product.highlights && product.highlights.length > 0 && (
            <div className="space-y-1.5 pt-2">
              <h3 className="text-sm font-extrabold text-[#0F2038]">Highlights</h3>
              <ul className="space-y-1">
                {product.highlights.map((h, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-slate-600">
                    <Check className="w-4 h-4 text-[#E89A97] shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Description & Specifications */}
      <div className="glass-surface border border-white/80 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-md grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <h2 className="text-lg font-extrabold text-[#0F2038]">Product Description</h2>
          <p className="text-sm text-slate-600 whitespace-pre-line leading-relaxed">
            {product.description}
          </p>
        </div>

        {product.specifications && Object.keys(product.specifications).length > 0 && (
          <div className="space-y-2">
            <h2 className="text-lg font-extrabold text-[#0F2038]">Specifications</h2>
            <dl className="divide-y divide-slate-100 border border-slate-100 rounded-2xl overflow-hidden bg-white/80">
              {Object.entries(product.specifications).map(([key, value]) => (
                <div key={key} className="grid grid-cols-2 px-3.5 py-2.5 text-xs sm:text-sm">
                  <dt className="font-semibold text-slate-500">{key}</dt>
                  <dd className="font-bold text-[#0F2038] text-right">{value}</dd>
                </div>
              ))}
              {product.origin_country && (
                <div className="grid grid-cols-2 px-3.5 py-2.5 text-xs sm:text-sm">
                  <dt className="font-semibold text-slate-500">Country of Origin</dt>
                  <dd className="font-bold text-[#0F2038] text-right">{product.origin_country}</dd>
                </div>
              )}
            </dl>
          </div>
        )}
      </div>

      {/* Customer Reviews */}
      <ProductReviews productId={product.id} />
    </div>
  );
}