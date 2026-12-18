'use client';

import { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';

const FAQS = [
  {
    q: 'How long does delivery take across India?',
    a: 'Most orders are dispatched within 24–48 hours and arrive in 3–7 business days depending on your PIN code. You can track your status anytime from the Orders page.',
  },
  {
    q: 'Is Cash on Delivery (COD) available?',
    a: 'Yes! We support both secure UPI payments and Cash on Delivery (COD) on eligible items across India.',
  },
  {
    q: 'What is the return & exchange policy?',
    a: 'We offer easy 7-day support for returns or exchanges if an item arrives damaged, defective, or in the wrong size. Simply reach out through our support details in the Footer.',
  },
  {
    q: 'How do I unlock free delivery?',
    a: 'Add ₹499 or more worth of items to your bag and Pan-India delivery automatically becomes free—watch the progress bar inside your Bag drawer!',
  },
];

export default function FaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section className="bg-white border border-slate-200/80 rounded-3xl p-5 sm:p-8 shadow-sm space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F2038] flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-[#E89A97]" />
            Common Questions
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Quick answers about shipping, UPI/COD, and returns.
          </p>
        </div>
      </div>

      <div className="divide-y divide-slate-200/80">
        {FAQS.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div key={item.q} className="py-3.5 first:pt-1 last:pb-1">
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                className="w-full flex items-center justify-between gap-4 text-left group"
              >
                <span className="text-sm font-bold text-[#0F2038] group-hover:text-[#1e3557] transition">
                  {item.q}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-[#E89A97] shrink-0 transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <p className="pt-2 text-xs sm:text-sm text-slate-600 leading-relaxed max-w-3xl">
                  {item.a}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}