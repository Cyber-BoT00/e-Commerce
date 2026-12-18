'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Heart,
  ShoppingBag,
  Star,
  Truck,
  ShieldCheck,
  RotateCcw,
  Check,
  Plus,
  Minus,
  Share2,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import PincodeChecker from '@/components/PincodeChecker';
import type { Product } from '@/types';

const WISHLIST_KEY = 'shefinds_wishlist';
const RECENT_KEY = 'shefinds_recent';

export default function ProductDetailClient({ product }: { product: Product }) {
  const { addItem, setIsOpen } = useCart();

  const mediaList = product.media || [];
  const availableSizes: string[] = Array.isArray((product as Product & { sizes?: string[] }).sizes)
    ? ((product as Product & { sizes?: string[] }).sizes as string[])
    : [];

  const [activeMediaIdx, setActiveMediaIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState(
    availableSizes.length > 0 ? availableSizes[0] : 'Standard'
  );
  const [qty, setQty] = useState(1);
  const [liked, setLiked] = useState(false);
  const [addedToast, setAddedToast] = useState(false);

  const activeMedia = mediaList[activeMediaIdx];
  const firstImage = mediaList.find((m) => m.type === 'image');

  const discount =
    product.compare_at_price && product.compare_at_price > product.base_price
      ? Math.round(
          ((product.compare_at_price - product.base_price) / product.compare_at_price) * 100
        )
      : 0;

  useEffect(() => {
    try {
      const saved: string[] = JSON.parse(localStorage.getItem(WISHLIST_KEY) || '[]');
      setLiked(saved.includes(product.id));

      // Save to Recently Viewed
      const recent: string[] = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
      const nextRecent = [product.id, ...recent.filter((id) => id !== product.id)].slice(0, 8);
      localStorage.setItem(RECENT_KEY, JSON.stringify(nextRecent));
    } catch {
      // ignore storage errors
    }
  }, [product.id]);

  const toggleWishlist = () => {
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

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: product.title,
          text: `Check out ${product.title} at ₹${product.base_price} on SheFinds!`,
          url: shareUrl,
        });
        return;
      } catch {
        // user cancelled share sheet
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      window.dispatchEvent(
        new CustomEvent('shefinds_toast', {
          detail: { text: 'Product link copied!', type: 'success' },
        })
      );
    } catch {
      // clipboard blocked
    }
  };

  const handleAddToBag = () => {
    addItem({
      productId: product.id,
      title: product.title,
      price: product.base_price,
      qty,
      size: selectedSize,
      imageFileId: firstImage?.fileId,
    });
    setAddedToast(true);
    window.dispatchEvent(
      new CustomEvent('shefinds_toast', {
        detail: { text: `Added ${qty} item${qty > 1 ? 's' : ''} to Bag`, type: 'cart' },
      })
    );
    setTimeout(() => setAddedToast(false), 2000);
    setIsOpen(true);
  };

  return (
    <div className="space-y-8 pb-24 md:pb-12">
      {/* Top Bar: Back + Share */}
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F2038] hover:text-[#E89A97] transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to all deals
        </Link>

        <button
          type="button"
          onClick={handleShare}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-200 hover:border-[#E89A97] text-xs font-bold text-[#0F2038] shadow-sm transition press-scale"
        >
          <Share2 className="w-3.5 h-3.5 text-[#E89A97]" />
          Share
        </button>
      </div>

      {/* Main Split Product Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
        {/* Left: Image & Video Gallery */}
        <div className="lg:col-span-6 space-y-3">
          <div className="relative aspect-[4/5] w-full rounded-3xl overflow-hidden bg-white border border-slate-200/80 shadow-sm">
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
              <div className="w-full h-full flex items-center justify-center text-sm text-slate-400">
                No Image Available
              </div>
            )}

            {discount > 0 && (
              <span className="absolute top-3 left-3 bg-[#0F2038] text-white text-xs font-extrabold px-3 py-1 rounded-full shadow-sm">
                {discount}% OFF
              </span>
            )}

            <button
              type="button"
              onClick={toggleWishlist}
              aria-label={liked ? 'Remove from wishlist' : 'Save to wishlist'}
              className="absolute top-3 right-3 w-10 h-10 rounded-full bg-white/95 backdrop-blur-sm border border-slate-200/80 flex items-center justify-center shadow-sm hover:scale-105 transition"
            >
              <Heart
                className={`w-5 h-5 ${
                  liked ? 'fill-rose-500 text-rose-500' : 'text-[#0F2038]'
                }`}
              />
            </button>
          </div>

          {mediaList.length > 1 && (
            <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
              {mediaList.map((m, idx) => (
                <button
                  key={m.fileId}
                  type="button"
                  onClick={() => setActiveMediaIdx(idx)}
                  className={`relative w-16 h-20 rounded-xl overflow-hidden border-2 shrink-0 transition ${
                    activeMediaIdx === idx
                      ? 'border-[#0F2038] shadow-sm'
                      : 'border-slate-200 opacity-75 hover:opacity-100'
                  }`}
                >
                  {m.type === 'video' ? (
                    <div className="w-full h-full bg-[#0F2038] text-white text-[9px] font-bold flex items-center justify-center">
                      VIDEO
                    </div>
                  ) : (
                    <img
                      src={`/api/media/${m.fileId}`}
                      alt={`${product.title} preview ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Details & Purchase Controls */}
        <div className="lg:col-span-6 space-y-5">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#E89A97]">
                {product.brand || product.category}
              </span>
              <span className="text-slate-300">•</span>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                {product.source_platform}
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#0F2038] leading-tight">
              {product.title}
            </h1>

            {product.rating_count && product.rating_count > 0 && (
              <div className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-800 px-3 py-1 rounded-full text-xs font-bold">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>{product.rating_avg}</span>
                <span className="text-amber-600/80">({product.rating_count} ratings)</span>
              </div>
            )}
          </div>

          {/* Price Block */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 flex items-baseline gap-3 shadow-sm">
            <span className="text-3xl font-extrabold text-[#0F2038]">
              ₹{product.base_price}
            </span>
            {product.compare_at_price && product.compare_at_price > product.base_price && (
              <>
                <span className="text-base text-slate-400 line-through">
                  ₹{product.compare_at_price}
                </span>
                <span className="text-xs font-extrabold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                  Save ₹{product.compare_at_price - product.base_price}
                </span>
              </>
            )}
          </div>

          {/* Interactive Size / Variant Pills */}
          {availableSizes.length > 0 && (
            <div className="space-y-2.5">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#0F2038]">
                Select Size / Option: <span className="text-[#E89A97]">{selectedSize}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {availableSizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border-2 transition press-scale ${
                        active
                          ? 'bg-[#0F2038] text-white border-[#0F2038]'
                          : 'bg-white text-[#0F2038] border-slate-200 hover:border-[#E89A97]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity Selector + Desktop CTA */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex items-center justify-between sm:justify-center border border-slate-200 bg-white rounded-2xl px-2 py-1.5 w-full sm:w-32">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="p-2 hover:bg-slate-100 rounded-xl transition"
                aria-label="Decrease quantity"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="text-sm font-extrabold text-[#0F2038] px-2">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => q + 1)}
                className="p-2 hover:bg-slate-100 rounded-xl transition"
                aria-label="Increase quantity"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAddToBag}
              className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl bg-[#0F2038] hover:bg-[#1a3152] text-white text-sm font-extrabold shadow-lg transition press-scale"
            >
              {addedToast ? (
                <>
                  <Check className="w-4 h-4 text-[#E89A97]" />
                  Added to Bag
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4 text-[#E89A97]" />
                  Add to Bag · ₹{product.base_price * qty}
                </>
              )}
            </button>
          </div>

          {/* Realistic PIN Code Delivery & COD Checker */}
          <PincodeChecker />

          {/* Description */}
          {product.description && (
            <div className="space-y-1.5 pt-2 border-t border-slate-200/70">
              <h2 className="text-sm font-extrabold text-[#0F2038]">Product Details</h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {product.description}
              </p>
            </div>
          )}

          {/* Trust Highlights */}
          <div className="grid grid-cols-3 gap-2.5 pt-1">
            <div className="bg-white border border-slate-200/80 rounded-2xl p-3 text-center space-y-1">
              <Truck className="w-4 h-4 mx-auto text-[#E89A97]" />
              <p className="text-[10px] font-bold text-[#0F2038]">
                {product.delivery_estimate || '3–7 Days'}
              </p>
            </div>
            <div className="bg-white border border-slate-200/80 rounded-2xl p-3 text-center space-y-1">
              <RotateCcw className="w-4 h-4 mx-auto text-[#E89A97]" />
              <p className="text-[10px] font-bold text-[#0F2038]">7-Day Return</p>
            </div>
            <div className="bg-white border border-slate-200/80 rounded-2xl p-3 text-center space-y-1">
              <ShieldCheck className="w-4 h-4 mx-auto text-[#E89A97]" />
              <p className="text-[10px] font-bold text-[#0F2038]">UPI &amp; COD</p>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Mobile Add-to-Bag Bar */}
      <div className="md:hidden fixed bottom-16 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80 px-4 py-3 shadow-[0_-6px_20px_rgba(15,32,56,0.08)] flex items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold text-slate-500 uppercase">Total ({qty})</p>
          <p className="text-lg font-extrabold text-[#0F2038]">₹{product.base_price * qty}</p>
        </div>
        <button
          type="button"
          onClick={handleAddToBag}
          className="flex-1 inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#0F2038] text-white text-xs font-extrabold press-scale shadow-sm"
        >
          <ShoppingBag className="w-4 h-4 text-[#E89A97]" />
          Add to Bag
        </button>
      </div>
    </div>
  );
}