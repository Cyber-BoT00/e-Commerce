import Link from 'next/link';
import {
  ShieldCheck,
  HeartHandshake,
  Truck,
  RotateCcw,
  ShoppingBag,
  Mail,
  Phone,
  MapPin,
} from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Hero */}
      <section className="rounded-3xl bg-gradient-to-br from-[#0F2038] via-[#182d4d] to-[#2c4263] text-white p-6 sm:p-10 shadow-lg space-y-4">
        <span className="inline-block bg-white/10 border border-white/20 text-[#E89A97] text-xs font-bold px-3 py-1 rounded-full">
          About SheFinds
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
          Curated Fashion &amp; Daily Finds, Handpicked With Care
        </h1>
        <p className="text-slate-200 text-sm sm:text-base max-w-2xl leading-relaxed">
          SheFinds is an independent online store owned and managed by{' '}
          <strong className="text-white">Priti Kumari</strong>. We handpick trending,
          well-rated products across Meesho, Amazon, and Flipkart so you get stylish,
          dependable picks in one simple place without endless scrolling.
        </p>
      </section>

      {/* Mission & Values */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-2">
          <HeartHandshake className="w-6 h-6 text-[#E89A97]" />
          <h2 className="text-base font-extrabold text-[#0F2038]">Honest Curation</h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Every product listed on SheFinds is selected for quality, practical value,
            and fair pricing—with clear variants, specs, and genuine customer reviews.
          </p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-2">
          <ShieldCheck className="w-6 h-6 text-[#E89A97]" />
          <h2 className="text-base font-extrabold text-[#0F2038]">Simple &amp; Safe Ordering</h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Order directly through UPI or Cash on Delivery (COD) and follow your status
            updates from Pending to Delivered inside your Orders page.
          </p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-2">
          <Truck className="w-6 h-6 text-[#E89A97]" />
          <h2 className="text-base font-extrabold text-[#0F2038]">Pan-India Shipping</h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Most orders arrive within 3–7 business days across India depending on your
            delivery PIN code.
          </p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-2">
          <RotateCcw className="w-6 h-6 text-[#E89A97]" />
          <h2 className="text-base font-extrabold text-[#0F2038]">Easy 7-Day Support</h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Need help with sizing, an exchange, or a return? Reach out to our support
            team anytime during working hours.
          </p>
        </div>
      </section>

      {/* Store & Owner Contact */}
      <section className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm space-y-4">
        <h2 className="text-lg font-extrabold text-[#0F2038]">Store Details</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm text-slate-600">
          <p className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-[#E89A97] shrink-0" />
            <span>
              Owner: <strong className="text-[#0F2038]">Priti Kumari</strong>
            </span>
          </p>
          <p className="flex items-center gap-2">
            <Phone className="w-4 h-4 text-[#E89A97] shrink-0" />
            <span>+91 98765 43210</span>
          </p>
          <p className="flex items-center gap-2">
            <Mail className="w-4 h-4 text-[#E89A97] shrink-0" />
            <span>support@shefinds.in</span>
          </p>
          <p className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#E89A97] shrink-0" />
            <span>SheFinds Store, Main Market Road, India</span>
          </p>
        </div>

        <div className="pt-2 flex flex-wrap gap-3">
          <Link
            href="/"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#0F2038] text-white text-xs sm:text-sm font-bold hover:bg-[#1a3152] transition"
          >
            Browse Deals
          </Link>
          <a
            href="/humans.txt"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl border border-slate-200 text-[#0F2038] text-xs sm:text-sm font-semibold hover:border-[#E89A97] transition"
          >
            View humans.txt
          </a>
        </div>
      </section>
    </div>
  );
}