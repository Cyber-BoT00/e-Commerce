'use client';

import { useState } from 'react';
import Link from 'next/link';
import { MessageCircle, X, Mail, HelpCircle, Package } from 'lucide-react';

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919999999999';
const SUPPORT_EMAIL = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || 'support@shefinds.in';

export default function SupportWidget() {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-32 md:bottom-20 right-4 z-40 flex flex-col items-end gap-2">
      {open && (
        <div className="w-64 bg-white border border-slate-200/80 rounded-2xl shadow-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-bold text-[#0F2038]">Need Help?</h3>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close support menu"
              className="p-1 text-slate-400 hover:text-[#0F2038] rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-2 text-xs font-semibold">
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                'Hi SheFinds! I have a question about an order or product.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 p-2.5 rounded-xl bg-emerald-50 text-emerald-800 hover:bg-emerald-100 transition"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>Chat on WhatsApp</span>
            </a>

            <a
              href={`mailto:${SUPPORT_EMAIL}?subject=SheFinds%20Support`}
              className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50 text-[#0F2038] hover:bg-slate-100 transition"
            >
              <Mail className="w-4 h-4 text-[#E89A97] shrink-0" />
              <span>Email Support</span>
            </a>

            <Link
              href="/orders"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50 text-[#0F2038] hover:bg-slate-100 transition"
            >
              <Package className="w-4 h-4 text-[#E89A97] shrink-0" />
              <span>Track My Order</span>
            </Link>

            <a
              href="/#all-deals"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50 text-[#0F2038] hover:bg-slate-100 transition"
            >
              <HelpCircle className="w-4 h-4 text-[#E89A97] shrink-0" />
              <span>Browse Deals &amp; FAQs</span>
            </a>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Open customer support"
        className="w-11 h-11 rounded-full bg-[#0F2038] text-white border border-[#E89A97]/40 shadow-lg flex items-center justify-center hover:bg-[#1a3152] transition press-scale"
      >
        {open ? <X className="w-5 h-5 text-[#E89A97]" /> : <MessageCircle className="w-5 h-5 text-[#E89A97]" />}
      </button>
    </div>
  );
}