'use client';

import { useState } from 'react';
import { Tag, CheckCircle2, X } from 'lucide-react';

export interface AppliedCoupon {
  code: string;
  discount: number;
}

export default function CouponBox({
  subtotal,
  applied,
  onApplyAction,
  onRemoveAction,
}: {
  subtotal: number;
  applied: AppliedCoupon | null;
  onApplyAction: (coupon: AppliedCoupon) => void;
  onRemoveAction: () => void;
}) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = code.trim().toUpperCase();
    setError('');

    if (clean === 'FIRST50') {
      if (subtotal < 299) {
        setError('Add ₹299 or more to use FIRST50.');
        return;
      }
      onApplyAction({ code: 'FIRST50', discount: 50 });
      setCode('');
      return;
    }

    if (clean === 'FESTIVE10') {
      const discount = Math.min(150, Math.round(subtotal * 0.1));
      onApplyAction({ code: 'FESTIVE10', discount });
      setCode('');
      return;
    }

    setError('Invalid code. Try FIRST50 or FESTIVE10.');
  };

  if (applied) {
    return (
      <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200/80 rounded-xl px-3 py-2 text-xs">
        <span className="inline-flex items-center gap-1.5 font-bold text-emerald-800">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          {applied.code} applied (-₹{applied.discount})
        </span>
        <button
          type="button"
          onClick={onRemoveAction}
          aria-label="Remove coupon"
          className="text-emerald-700 hover:text-rose-600"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <form onSubmit={handleApply} className="flex gap-2">
        <div className="relative flex-1">
          <Tag className="w-3.5 h-3.5 text-[#E89A97] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="Coupon (FIRST50 / FESTIVE10)"
            className="w-full border border-slate-200 rounded-xl pl-8 pr-3 py-1.5 text-xs font-semibold text-[#0F2038] bg-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#E89A97]"
          />
        </div>
        <button
          type="submit"
          className="px-3.5 py-1.5 rounded-xl bg-[#0F2038] text-white text-xs font-bold hover:bg-[#1a3152] transition press-scale"
        >
          Apply
        </button>
      </form>
      {error && <p className="text-[11px] font-semibold text-rose-600">{error}</p>}
    </div>
  );
}