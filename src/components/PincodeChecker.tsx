'use client';

import { useState } from 'react';
import { MapPin, Truck, CheckCircle2, ShieldCheck, AlertCircle } from 'lucide-react';

export default function PincodeChecker() {
  const [pincode, setPincode] = useState('');
  const [result, setResult] = useState<null | {
    valid: boolean;
    message: string;
    eta?: string;
    cod?: boolean;
  }>(null);

  const checkPincode = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pincode.trim();

    if (!/^[1-9][0-9]{5}$/.test(cleaned)) {
      setResult({
        valid: false,
        message: 'Please enter a valid 6-digit Indian PIN code.',
      });
      return;
    }

    // Simple realistic ETA estimate based on metro vs non-metro prefix
    const isMetro = ['1', '2', '4', '5', '6', '7'].includes(cleaned[0]);
    const etaDays = isMetro ? '3–5 business days' : '5–7 business days';

    setResult({
      valid: true,
      message: `Delivery available to ${cleaned}`,
      eta: etaDays,
      cod: true,
    });
  };

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-4 space-y-3 shadow-sm">
      <div className="flex items-center gap-2 text-xs font-extrabold text-[#0F2038] uppercase tracking-wider">
        <MapPin className="w-4 h-4 text-[#E89A97]" />
        <span>Check Delivery &amp; COD</span>
      </div>

      <form onSubmit={checkPincode} className="flex gap-2">
        <input
          type="text"
          inputMode="numeric"
          maxLength={6}
          value={pincode}
          onChange={(e) => {
            setPincode(e.target.value.replace(/\D/g, ''));
            if (result) setResult(null);
          }}
          placeholder="Enter 6-digit PIN code"
          className="flex-1 border border-slate-200 rounded-xl px-3 py-2 text-sm text-[#0F2038] bg-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#E89A97]"
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-xl bg-[#0F2038] hover:bg-[#1a3152] text-white text-xs font-extrabold transition press-scale shrink-0"
        >
          Check
        </button>
      </form>

      {result && (
        <div
          className={`rounded-xl p-3 text-xs space-y-1.5 ${
            result.valid
              ? 'bg-emerald-50 border border-emerald-200/70 text-emerald-900'
              : 'bg-rose-50 border border-rose-200/70 text-rose-700'
          }`}
        >
          <p className="font-bold flex items-center gap-1.5">
            {result.valid ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
            )}
            <span>{result.message}</span>
          </p>

          {result.valid && (
            <div className="pl-5 space-y-1 text-[11px] text-emerald-800">
              <p className="flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5" />
                <span>
                  Estimated delivery: <strong>{result.eta}</strong>
                </span>
              </p>
              <p className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Cash on Delivery (COD) &amp; UPI available</span>
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}