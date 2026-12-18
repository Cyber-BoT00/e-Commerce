'use client';

import Link from 'next/link';
import { Mail, Phone, MapPin, ShieldCheck, Truck, RotateCcw } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#0F2038] text-slate-200 mt-12">
      {/* Top Trust Bar */}
      <div className="border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-center sm:text-left">
          <div className="flex items-center justify-center sm:justify-start gap-3">
            <Truck className="w-5 h-5 text-[#E89A97] shrink-0" />
            <div>
              <p className="text-xs sm:text-sm font-bold text-white">Fast Pan-India Delivery</p>
              <p className="text-[11px] text-slate-400">3–7 business days shipping</p>
            </div>
          </div>
          <div className="flex items-center justify-center sm:justify-start gap-3">
            <RotateCcw className="w-5 h-5 text-[#E89A97] shrink-0" />
            <div>
              <p className="text-xs sm:text-sm font-bold text-white">Easy Returns &amp; Exchanges</p>
              <p className="text-[11px] text-slate-400">Hassle-free 7-day support</p>
            </div>
          </div>
          <div className="flex items-center justify-center sm:justify-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#E89A97] shrink-0" />
            <div>
              <p className="text-xs sm:text-sm font-bold text-white">Secure UPI &amp; COD</p>
              <p className="text-[11px] text-slate-400">Safe checkout on every order</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Columns */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {/* Brand Info */}
        <div className="space-y-3">
          <div className="inline-block bg-white rounded-xl px-2.5 py-1.5">
            <img src="/logo.png" alt="SheFinds" className="h-12 w-auto object-contain" />
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Curated trending finds from Meesho, Amazon, and Flipkart—handpicked for quality, style, and everyday value.
          </p>
          <p className="text-xs text-slate-400">
            Owned &amp; Managed by <strong className="text-white">Priti Kumari</strong>
          </p>
        </div>

        {/* Quick Links */}
        <div className="space-y-2.5">
          <h3 className="text-sm font-bold text-white">Quick Links</h3>
          <ul className="space-y-2 text-xs text-slate-300">
            <li><Link href="/" className="hover:text-[#E89A97] transition">Home</Link></li>
            <li><Link href="/about" className="hover:text-[#E89A97] transition">About Us</Link></li>
            <li><Link href="/orders" className="hover:text-[#E89A97] transition">Track My Orders</Link></li>
            <li><Link href="/checkout" className="hover:text-[#E89A97] transition">Checkout</Link></li>
            <li><Link href="/login" className="hover:text-[#E89A97] transition">Customer Login</Link></li>
            <li>
              <a
                href="/humans.txt"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#E89A97] transition"
              >
                humans.txt
              </a>
            </li>
          </ul>
        </div>

        {/* Popular Categories */}
        <div className="space-y-2.5">
          <h3 className="text-sm font-bold text-white">Categories</h3>
          <ul className="space-y-2 text-xs text-slate-300">
            <li>Fashion &amp; Apparel</li>
            <li>Jewellery &amp; Accessories</li>
            <li>Beauty &amp; Skincare</li>
            <li>Footwear &amp; Home Decor</li>
          </ul>
        </div>

        {/* Contact Info */}
        <div className="space-y-2.5">
          <h3 className="text-sm font-bold text-white">Contact Us</h3>
          <ul className="space-y-2 text-xs text-slate-300">
            <li className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-[#E89A97] shrink-0" />
              <span>+91 98765 43210</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-[#E89A97] shrink-0" />
              <span>support@shefinds.in</span>
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="w-3.5 h-3.5 text-[#E89A97] shrink-0 mt-0.5" />
              <span>SheFinds Store, Main Market Road, India</span>
            </li>
            <li className="text-[11px] text-slate-400 pt-1">
              Support Hours: Mon–Sat, 10:00 AM – 7:00 PM IST
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Copyright */}
      <div className="border-t border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400">
          <p>© 2026 SheFinds. All rights reserved. Owner: Priti Kumari.</p>
          <p>Privacy Policy · Terms of Service · Shipping &amp; Returns</p>
        </div>
      </div>
    </footer>
  );
}