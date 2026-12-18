'use client';

import { CheckCircle2, Package, Truck, Home, Clock, ExternalLink } from 'lucide-react';

const STEPS = [
  { key: 'pending', label: 'Placed', icon: Clock },
  { key: 'packed', label: 'Packed', icon: Package },
  { key: 'shipped', label: 'Shipped', icon: Truck },
  { key: 'out_for_delivery', label: 'Out for Delivery', icon: Truck },
  { key: 'delivered', label: 'Delivered', icon: Home },
];

export default function OrderTimeline({
  status,
  trackingUrl,
  awb,
}: {
  status: string;
  trackingUrl?: string | null;
  awb?: string | null;
}) {
  const normalized = (status || 'pending').toLowerCase();
  const currentIdx = Math.max(
    0,
    STEPS.findIndex((s) => s.key === normalized || normalized.includes(s.key))
  );

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-4 space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <p className="text-xs font-extrabold uppercase tracking-wider text-[#0F2038]">
          Order Status Timeline
        </p>
        {awb && (
          <span className="text-[11px] font-bold bg-slate-100 text-[#0F2038] px-2.5 py-1 rounded-full">
            AWB: {awb}
          </span>
        )}
      </div>

      <div className="grid grid-cols-5 gap-1.5 relative">
        {STEPS.map((step, idx) => {
          const done = idx <= currentIdx;
          const Icon = step.icon;
          return (
            <div key={step.key} className="flex flex-col items-center text-center gap-1.5">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition ${
                  done
                    ? 'bg-[#0F2038] border-[#0F2038] text-[#E89A97]'
                    : 'bg-slate-50 border-slate-200 text-slate-400'
                }`}
              >
                {done && idx < currentIdx ? (
                  <CheckCircle2 className="w-4 h-4 text-[#E89A97]" />
                ) : (
                  <Icon className="w-3.5 h-3.5" />
                )}
              </div>
              <span
                className={`text-[9px] sm:text-[10px] font-bold leading-tight ${
                  done ? 'text-[#0F2038]' : 'text-slate-400'
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>

      {trackingUrl && (
        <a
          href={trackingUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F2038] bg-[#E89A97]/20 hover:bg-[#E89A97]/35 px-3 py-1.5 rounded-xl transition"
        >
          Track on Courier Site
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      )}
    </div>
  );
}