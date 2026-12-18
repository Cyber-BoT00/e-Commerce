'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Search,
  Flame,
  Star,
  Truck,
  ShieldCheck,
  RotateCcw,
  CheckCircle2,
  ArrowRight,
  ShoppingBag,
  SlidersHorizontal,
} from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import type { Product } from '@/types';

const QUICK_CATEGORIES = [
  'All',
  'Fashion & Apparel',
  'Jewellery & Accessories',
  'Beauty & Skincare',
  'Footwear',
  'Home & Kitchen',
  'Electronics & Gadgets',
  'Kids & Toys',
];

export default function HomeClient({ products }: { products: Product[] }) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'price_asc' | 'price_desc' | 'rating'>('newest');

  const featuredProducts = useMemo(() => products.slice(0, 3), [products]);

  const heroImages = useMemo(() => {
    const imgs: { id: string; fileId: string; title: string; price: number }[] = [];
    for (const p of products) {
      const firstImg = p.media?.find((m) => m.type === 'image');
      if (firstImg) {
        imgs.push({
          id: p.id,
          fileId: firstImg.fileId,
          title: p.title,
          price: p.base_price,
        });
      }
      if (imgs.length >= 3) break;
    }
    return imgs;
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = products.filter((p) => {
      const matchesCat =
        selectedCategory === 'All' ||
        p.category?.toLowerCase() === selectedCategory.toLowerCase();
      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        (p.brand || '').toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q) ||
        (p.source_platform || '').toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });

    if (sortBy === 'price_asc') {
      list = [...list].sort((a, b) => a.base_price - b.base_price);
    } else if (sortBy === 'price_desc') {
      list = [...list].sort((a, b) => b.base_price - a.base_price);
    } else if (sortBy === 'rating') {
      list = [...list].sort((a, b) => (b.rating_avg || 0) - (a.rating_avg || 0));
    }
    return list;
  }, [products, selectedCategory, searchQuery, sortBy]);

  return (
    <div className="space-y-8 sm:space-y-12 pb-10">
      {/* 1. Editorial Split Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0F2038] via-[#182d4d] to-[#2c4263] text-white p-6 sm:p-10 shadow-lg">
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-1.5 bg-white/10 border border-white/20 text-[11px] sm:text-xs font-bold px-3 py-1 rounded-full">
              <Flame className="w-3.5 h-3.5 text-[#E89A97]" />
              Curated Trending Drops · Updated Daily
            </span>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Handpicked Style &amp; Daily Deals at{' '}
              <span className="text-[#E89A97]">Honest Prices</span>
            </h1>

            <p className="text-slate-200 text-sm sm:text-base max-w-xl leading-relaxed">
              We scour Meesho, Amazon, and Flipkart to bring you the best-rated fashion,
              jewellery, beauty, and home essentials—all in one clean store with UPI &amp; COD.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#all-deals"
                className="inline-flex items-center gap-2 bg-[#E89A97] text-[#0F2038] font-extrabold text-sm px-5 py-3 rounded-xl hover:bg-[#f0adaa] transition shadow-sm"
              >
                <ShoppingBag className="w-4 h-4" />
                Explore {products.length} Live Deals
              </a>
              <Link
                href="/orders"
                className="inline-flex items-center gap-1.5 bg-white/10 border border-white/20 text-white font-bold text-sm px-4 py-3 rounded-xl hover:bg-white/20 transition"
              >
                Track Orders
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Right: Visual Product Collage */}
          <div className="lg:col-span-5">
            {heroImages.length > 0 ? (
              <div className="grid grid-cols-2 gap-3">
                {heroImages.map((img, idx) => (
                  <Link
                    key={img.id}
                    href={`/product/${img.id}`}
                    className={`group relative rounded-2xl overflow-hidden border border-white/15 bg-white/5 ${
                      idx === 0 ? 'col-span-2 h-44 sm:h-52' : 'h-32 sm:h-36'
                    }`}
                  >
                    <img
                      src={`/api/media/${img.fileId}`}
                      alt={img.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0F2038]/90 via-[#0F2038]/40 to-transparent p-2.5">
                      <p className="text-[11px] font-bold text-white truncate">{img.title}</p>
                      <p className="text-[11px] font-extrabold text-[#E89A97]">₹{img.price}</p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-white/15 bg-white/5 p-6 text-center space-y-2">
                <ShoppingBag className="w-8 h-8 mx-auto text-[#E89A97]" />
                <p className="text-sm font-bold text-white">Fresh Drops Coming Daily</p>
                <p className="text-xs text-slate-300">
                  Add products in the Admin panel to showcase featured photos right here.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. Quick Trust Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 sm:p-4 flex items-center gap-3 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-[#E89A97]/20 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5 text-[#0F2038]" />
          </div>
          <div>
            <p className="text-xs font-extrabold text-[#0F2038]">Quality Checked</p>
            <p className="text-[11px] text-slate-500">Handpicked sellers</p>
          </div>
        </div>
        <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 sm:p-4 flex items-center gap-3 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
            <Truck className="w-5 h-5 text-[#0F2038]" />
          </div>
          <div>
            <p className="text-xs font-extrabold text-[#0F2038]">Fast Delivery</p>
            <p className="text-[11px] text-slate-500">3–7 days Pan-India</p>
          </div>
        </div>
        <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 sm:p-4 flex items-center gap-3 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
            <RotateCcw className="w-5 h-5 text-[#0F2038]" />
          </div>
          <div>
            <p className="text-xs font-extrabold text-[#0F2038]">Easy Returns</p>
            <p className="text-[11px] text-slate-500">7-day exchange</p>
          </div>
        </div>
        <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 sm:p-4 flex items-center gap-3 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-[#E89A97]/20 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5 text-[#0F2038]" />
          </div>
          <div>
            <p className="text-xs font-extrabold text-[#0F2038]">UPI &amp; COD</p>
            <p className="text-[11px] text-slate-500">Safe checkout</p>
          </div>
        </div>
      </section>

      {/* 3. Featured Spotlight (Top 3 Picks) */}
      {featuredProducts.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F2038] flex items-center gap-2">
                <Flame className="w-5 h-5 text-[#E89A97]" />
                Today&apos;s Spotlight
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Top curated picks our shoppers are loving right now.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {featuredProducts.map((product) => {
              const firstImg = product.media?.find((m) => m.type === 'image');
              const discount =
                product.compare_at_price && product.compare_at_price > product.base_price
                  ? Math.round(
                      ((product.compare_at_price - product.base_price) /
                        product.compare_at_price) *
                        100
                    )
                  : 0;
              return (
                <Link
                  key={product.id}
                  href={`/product/${product.id}`}
                  className="group bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm hover:shadow-md hover:border-[#E89A97] transition flex flex-row md:flex-col"
                >
                  <div className="relative w-28 sm:w-36 md:w-full h-28 sm:h-36 md:h-52 bg-slate-100 shrink-0 overflow-hidden">
                    {firstImg ? (
                      <img
                        src={`/api/media/${firstImg.fileId}`}
                        alt={product.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
                        No Image
                      </div>
                    )}
                    {discount > 0 && (
                      <span className="absolute top-2 left-2 bg-[#0F2038] text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                        {discount}% OFF
                      </span>
                    )}
                  </div>

                  <div className="p-3.5 sm:p-4 flex flex-col justify-between flex-1 gap-2">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#E89A97]">
                        {product.brand || product.category} · {product.source_platform}
                      </span>
                      <h3 className="text-sm font-extrabold text-[#0F2038] line-clamp-2 leading-snug">
                        {product.title}
                      </h3>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-base font-extrabold text-[#0F2038]">
                          ₹{product.base_price}
                        </span>
                        {product.compare_at_price &&
                          product.compare_at_price > product.base_price && (
                            <span className="text-xs text-slate-400 line-through">
                              ₹{product.compare_at_price}
                            </span>
                          )}
                      </div>
                      {product.rating_count && product.rating_count > 0 ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                          {product.rating_avg}
                        </span>
                      ) : (
                        <span className="text-[11px] font-bold text-[#0F2038] inline-flex items-center gap-1">
                          Shop <ArrowRight className="w-3 h-3 text-[#E89A97]" />
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* 4. All Active Deals with Search, Category Pills & Sort */}
      <section id="all-deals" className="space-y-5 scroll-mt-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F2038]">
              All Active Deals
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Showing {filteredProducts.length} of {products.length} curated products
            </p>
          </div>

          {/* Search & Sort Controls */}
          <div className="flex flex-col sm:flex-row gap-2.5 w-full md:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search kurtis, jewellery, brand..."
                className="w-full border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#E89A97]"
              />
            </div>

            <div className="relative flex items-center">
              <SlidersHorizontal className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="w-full sm:w-44 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-sm font-semibold text-[#0F2038] bg-white focus:outline-none focus:ring-2 focus:ring-[#E89A97]"
              >
                <option value="newest">Newest First</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {QUICK_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 px-3.5 py-2 rounded-full text-xs font-bold border transition ${
                  active
                    ? 'bg-[#0F2038] text-white border-[#0F2038]'
                    : 'bg-white text-[#0F2038] border-slate-200 hover:border-[#E89A97]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white border border-slate-200/80 rounded-2xl p-10 text-center space-y-2 shadow-sm">
            <p className="text-sm font-bold text-[#0F2038]">No matching products found</p>
            <p className="text-xs text-slate-500">
              Try clearing your search or choosing &quot;All&quot; categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="mt-2 inline-flex items-center px-4 py-2 rounded-xl bg-[#0F2038] text-white text-xs font-bold"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 5. How Ordering Works */}
      <section className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
        <div className="text-center max-w-xl mx-auto space-y-1">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F2038]">
            How SheFinds Works
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Simple, transparent shopping in 3 quick steps.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-[#F8FAFC] border border-slate-200/60 rounded-2xl p-4 space-y-1.5">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#0F2038] text-[#E89A97] text-xs font-extrabold">
              1
            </span>
            <h3 className="text-sm font-extrabold text-[#0F2038]">Pick Your Find &amp; Variant</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Browse verified listings, compare sizes or packs with live prices, and read customer reviews.
            </p>
          </div>
          <div className="bg-[#F8FAFC] border border-slate-200/60 rounded-2xl p-4 space-y-1.5">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#0F2038] text-[#E89A97] text-xs font-extrabold">
              2
            </span>
            <h3 className="text-sm font-extrabold text-[#0F2038]">Checkout with UPI or COD</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Add to cart, enter your delivery address, and choose secure UPI payment or Cash on Delivery.
            </p>
          </div>
          <div className="bg-[#F8FAFC] border border-slate-200/60 rounded-2xl p-4 space-y-1.5">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#0F2038] text-[#E89A97] text-xs font-extrabold">
              3
            </span>
            <h3 className="text-sm font-extrabold text-[#0F2038]">Track to Your Doorstep</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Follow every update from Pending to Delivered inside your Orders page with 7-day support.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}