'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, Heart, ShoppingBag, X } from 'lucide-react';

interface ToastMessage {
  id: number;
  text: string;
  type?: 'success' | 'wishlist' | 'cart';
}

export default function ToastProvider() {
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    const handleToast = (e: Event) => {
      const custom = e as CustomEvent<{ text: string; type?: 'success' | 'wishlist' | 'cart' } | string>;
      const payload = typeof custom.detail === 'string'
        ? { text: custom.detail, type: 'success' as const }
        : { text: custom.detail.text, type: custom.detail.type || ('success' as const) };

      const id = Date.now();
      setToast({ id, text: payload.text, type: payload.type });

      setTimeout(() => {
        setToast((prev) => (prev?.id === id ? null : prev));
      }, 2600);
    };

    window.addEventListener('shefinds_toast', handleToast);
    return () => window.removeEventListener('shefinds_toast', handleToast);
  }, []);

  if (!toast) return null;

  return (
    <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-[120] px-4 w-full max-w-sm pointer-events-none">
      <div className="pointer-events-auto flex items-center justify-between gap-3 bg-[#0F2038]/95 backdrop-blur-md text-white px-4 py-3 rounded-2xl shadow-2xl border border-[#E89A97]/35 animate-in fade-in slide-in-from-bottom-4 duration-200">
        <div className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold">
          {toast.type === 'wishlist' ? (
            <Heart className="w-4 h-4 fill-[#E89A97] text-[#E89A97] shrink-0" />
          ) : toast.type === 'cart' ? (
            <ShoppingBag className="w-4 h-4 text-[#E89A97] shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-[#E89A97] shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>

        <button
          type="button"
          onClick={() => setToast(null)}
          aria-label="Dismiss notification"
          className="text-slate-300 hover:text-white transition"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}