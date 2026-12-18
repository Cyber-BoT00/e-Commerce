'use client';

import { useEffect, useState } from 'react';
import { Star, CheckCircle2, MessageSquarePlus } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { ProductReview } from '@/types';

export default function ProductReviews({ productId }: { productId: string }) {
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const supabase = createClient();

  async function loadReviews() {
    setLoading(true);
    const { data } = await supabase
      .from('product_reviews')
      .select('*')
      .eq('product_id', productId)
      .order('created_at', { ascending: false });
    setReviews((data as ProductReview[]) || []);
    setLoading(false);
  }

  useEffect(() => {
    loadReviews();
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      if (data.user?.email) setName(data.user.email.split('@')[0]);
    });
  }, [productId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setError('Please login first to post a review.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const { error: err } = await supabase.from('product_reviews').insert({
        product_id: productId,
        user_id: user.id,
        reviewer_name: name.trim() || 'SheFinds Buyer',
        rating,
        title: title.trim() || null,
        comment: comment.trim(),
        is_verified: true,
      });
      if (err) throw err;
      setTitle('');
      setComment('');
      setRating(5);
      await loadReviews();
    } catch (err: any) {
      setError(err.message || 'Could not submit review');
    } finally {
      setSubmitting(false);
    }
  };

  const total = reviews.length;
  const avg = total
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / total).toFixed(1)
    : '0.0';

  return (
    <section className="glass-surface border border-white/80 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-md space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#0F2038]">Customer Reviews</h2>
          <p className="text-xs text-slate-500">
            Real feedback from SheFinds shoppers
          </p>
        </div>

        <div className="flex items-center gap-3 bg-slate-50 border border-slate-200/70 rounded-2xl px-4 py-2.5">
          <span className="text-2xl font-extrabold text-[#0F2038]">{avg}</span>
          <div>
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  className={`w-4 h-4 ${
                    s <= Math.round(Number(avg))
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-slate-300'
                  }`}
                />
              ))}
            </div>
            <p className="text-[11px] font-semibold text-slate-500">
              {total} {total === 1 ? 'review' : 'reviews'}
            </p>
          </div>
        </div>
      </div>

      {/* Write a Review Form */}
      <form onSubmit={handleSubmit} className="bg-slate-50/80 border border-slate-200/80 rounded-2xl p-4 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-[#0F2038]">
          <MessageSquarePlus className="w-4 h-4 text-[#E89A97]" />
          Write a Review
        </div>

        {error && (
          <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
            {error}
          </p>
        )}

        <div className="flex items-center gap-1.5">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              className="p-0.5 transition hover:scale-110"
              aria-label={`Rate ${star} stars`}
            >
              <Star
                className={`w-6 h-6 ${
                  star <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                }`}
              />
            </button>
          ))}
          <span className="text-xs font-semibold text-slate-600 ml-1">{rating}/5</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your Name"
            className="border border-slate-200 rounded-xl px-3 py-2 text-sm"
          />
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Headline (e.g. Loved the quality!)"
            className="border border-slate-200 rounded-xl px-3 py-2 text-sm"
          />
        </div>

        <textarea
          required
          rows={3}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Share how the quality, sizing, and delivery felt..."
          className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
        />

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#0F2038] text-white text-xs sm:text-sm font-bold hover:bg-[#1a3152] disabled:opacity-60 transition"
        >
          {submitting ? 'Submitting...' : 'Submit Review'}
        </button>
      </form>

      {/* Reviews List */}
      {loading ? (
        <p className="text-sm text-slate-500">Loading reviews...</p>
      ) : reviews.length === 0 ? (
        <p className="text-sm text-slate-500 text-center py-4">
          No reviews yet. Be the first to review this product!
        </p>
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <article key={r.id} className="bg-white/90 border border-slate-100 rounded-2xl p-4 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-[#0F2038]">{r.reviewer_name}</span>
                  {r.is_verified && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full">
                      <CheckCircle2 className="w-3 h-3" /> Verified Buyer
                    </span>
                  )}
                </div>
                <span className="text-[11px] text-slate-400">
                  {new Date(r.created_at).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
              </div>
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`w-3.5 h-3.5 ${
                      s <= r.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                    }`}
                  />
                ))}
              </div>
              {r.title && <p className="font-bold text-sm text-slate-800">{r.title}</p>}
              <p className="text-sm text-slate-600 leading-relaxed">{r.comment}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}