'use client';

import { useState } from 'react';
import { Star, CheckCircle2 } from 'lucide-react';

interface ReviewItem {
  id: string;
  name: string;
  rating: number;
  text: string;
  date: string;
}

const DEFAULT_REVIEWS: ReviewItem[] = [
  {
    id: 'r1',
    name: 'Ananya S.',
    rating: 5,
    text: 'Fabric quality and finishing are genuinely impressive for this price. Delivered in 4 days!',
    date: 'Verified Buyer',
  },
  {
    id: 'r2',
    name: 'Priya M.',
    rating: 4,
    text: 'Matches the photos nicely. Fits true to size and came well packed.',
    date: 'Verified Buyer',
  },
];

export default function ProductReviews({
  avgRating = 4.5,
  totalCount = 2,
}: {
  avgRating?: number;
  totalCount?: number;
}) {
  const [reviews, setReviews] = useState<ReviewItem[]>(DEFAULT_REVIEWS);
  const [name, setName] = useState('');
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !text.trim()) return;
    setReviews((prev) => [
      {
        id: String(Date.now()),
        name: name.trim(),
        rating,
        text: text.trim(),
        date: 'Just now',
      },
      ...prev,
    ]);
    setName('');
    setText('');
    setRating(5);
    window.dispatchEvent(
      new CustomEvent('shefinds_toast', {
        detail: { text: 'Thanks for your review!', type: 'success' },
      })
    );
  };

  return (
    <section className="bg-white border border-slate-200/80 rounded-3xl p-5 sm:p-6 space-y-5 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/70 pb-4">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F2038]">
            Customer Reviews
          </h2>
          <p className="text-xs text-slate-500">{totalCount || reviews.length} ratings</p>
        </div>
        <div className="flex items-center gap-2 bg-amber-50 border border-amber-200/70 px-4 py-2 rounded-2xl">
          <span className="text-2xl font-extrabold text-[#0F2038]">{avgRating || 4.5}</span>
          <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
        </div>
      </div>

      {/* Star Breakdown Bars */}
      <div className="space-y-1.5 max-w-sm">
        {[5, 4, 3, 2, 1].map((s, idx) => {
          const pct = [72, 18, 6, 3, 1][idx];
          return (
            <div key={s} className="flex items-center gap-2 text-[11px] font-bold text-slate-600">
              <span className="w-5">{s}★</span>
              <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#E89A97] rounded-full"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="w-8 text-right text-slate-400">{pct}%</span>
            </div>
          );
        })}
      </div>

      {/* Review List */}
      <div className="space-y-3">
        {reviews.map((r) => (
          <div key={r.id} className="border border-slate-200/70 rounded-2xl p-3.5 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-extrabold text-[#0F2038] inline-flex items-center gap-1.5">
                {r.name}
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              </p>
              <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                {r.rating} ★
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">{r.text}</p>
            <p className="text-[10px] text-slate-400 font-semibold">{r.date}</p>
          </div>
        ))}
      </div>

      {/* Write a Review */}
      <form onSubmit={handleSubmit} className="space-y-2.5 pt-2 border-t border-slate-200/70">
        <p className="text-xs font-extrabold text-[#0F2038]">Write a Review</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#E89A97]"
          />
          <select
            value={rating}
            onChange={(e) => setRating(Number(e.target.value))}
            className="border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-[#0F2038] focus:outline-none focus:ring-2 focus:ring-[#E89A97]"
          >
            <option value={5}>5 Stars — Loved it</option>
            <option value={4}>4 Stars — Good</option>
            <option value={3}>3 Stars — Okay</option>
            <option value={2}>2 Stars — Below average</option>
            <option value={1}>1 Star — Disappointed</option>
          </select>
        </div>
        <textarea
          rows={2}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Share your feedback about fit, quality, or delivery..."
          className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#E89A97]"
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-xl bg-[#0F2038] text-white text-xs font-bold hover:bg-[#1a3152] transition press-scale"
        >
          Submit Review
        </button>
      </form>
    </section>
  );
}