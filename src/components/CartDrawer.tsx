'use client';

import Link from 'next/link';
import { X, Trash2, Plus, Minus, ShoppingBag, Truck, ArrowRight } from 'lucide-react';
import { useCart } from '@/context/CartContext';

const FREE_DELIVERY_THRESHOLD = 499;

export default function CartDrawer() {
  const { items, isOpen, setIsOpen, updateQty, removeItem } = useCart();

  if (!isOpen) return null;

  // Calculate subtotal directly from items
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const remaining = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);
  const progress = Math.min(100, Math.round((subtotal / FREE_DELIVERY_THRESHOLD) * 100));

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      {/* Frosted Backdrop */}
      <div
        className="absolute inset-0 bg-[#0F2038]/40 backdrop-blur-sm"
        onClick={() => setIsOpen(false)}
      />

      {/* Drawer Panel */}
      <aside className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col z-10">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200/80 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#E89A97]" />
            <h2 className="font-display text-lg font-bold text-[#0F2038]">Your Bag</h2>
            <span className="text-xs font-bold bg-[#E89A97]/20 text-[#0F2038] px-2 py-0.5 rounded-full">
              {items.reduce((sum, i) => sum + i.qty, 0)}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 transition press-scale"
            aria-label="Close bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Delivery Progress Bar */}
        <div className="px-5 py-3 bg-[#F8FAFC] border-b border-slate-200/70 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#0F2038]">
            <Truck className="w-4 h-4 text-[#E89A97] shrink-0" />
            {remaining === 0 ? (
              <span>
                You unlocked <strong>FREE Pan-India Delivery!</strong>
              </span>
            ) : (
              <span>
                Add <strong>₹{remaining}</strong> more for <strong>Free Delivery</strong>
              </span>
            )}
          </div>
          <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#0F2038] to-[#E89A97] transition-all duration-300 rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Items List */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-3 py-12">
              <div className="w-16 h-16 rounded-full bg-[#E89A97]/15 flex items-center justify-center">
                <ShoppingBag className="w-7 h-7 text-[#0F2038]" />
              </div>
              <p className="font-display text-lg font-bold text-[#0F2038]">Your bag is empty</p>
              <p className="text-xs text-slate-500 max-w-xs">
                Explore today&apos;s curated deals and add your favorites here.
              </p>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="px-5 py-2.5 rounded-xl bg-[#0F2038] text-white text-xs font-bold press-scale"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={`${item.productId}-${item.size || 'base'}`}
                className="flex gap-3 p-3 rounded-2xl border border-slate-200/80 bg-white shadow-sm"
              >
                <div className="w-18 h-18 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                  {item.imageFileId ? (
                    <img
                      src={`/api/media/${item.imageFileId}`}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[10px] text-slate-400">
                      No Img
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0 flex flex-col justify-between gap-1.5">
                  <div>
                    <p className="text-xs font-bold text-[#0F2038] line-clamp-2">{item.title}</p>
                    {item.size && (
                      <p className="text-[10px] font-semibold text-slate-500">{item.size}</p>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-extrabold text-[#0F2038]">
                      ₹{item.price * item.qty}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden">
                        <button
                          type="button"
                          onClick={() => updateQty(item.productId, item.size || '', item.qty - 1)}
                          className="p-1.5 hover:bg-slate-100 transition"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2 text-xs font-bold">{item.qty}</span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.productId, item.size || '', item.qty + 1)}
                          className="p-1.5 hover:bg-slate-100 transition"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item.productId, item.size || '')}
                        className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Checkout CTA */}
        {items.length > 0 && (
          <div className="p-5 border-t border-slate-200/80 bg-white space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600 font-semibold">Subtotal</span>
              <span className="text-lg font-extrabold text-[#0F2038]">₹{subtotal}</span>
            </div>
            <Link
              href="/checkout"
              onClick={() => setIsOpen(false)}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-[#0F2038] text-white text-sm font-bold hover:bg-[#1a3152] transition press-scale shadow-md"
            >
              Proceed to Checkout
              <ArrowRight className="w-4 h-4 text-[#E89A97]" />
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}