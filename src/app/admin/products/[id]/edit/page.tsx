'use client';

import { Suspense, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Save, Trash2, Upload, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { Product } from '@/types';

const CATEGORIES = [
  'Fashion & Apparel',
  'Jewellery & Accessories',
  'Beauty & Skincare',
  'Footwear',
  'Home & Kitchen',
  'Electronics & Gadgets',
  'Kids & Toys',
];

function EditProductContent() {
  const params = useParams();
  const router = useRouter();
  const productId = String(params.id || '');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [title, setTitle] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [sourcePlatform, setSourcePlatform] = useState('Meesho');
  const [basePrice, setBasePrice] = useState('');
  const [compareAtPrice, setCompareAtPrice] = useState('');
  const [deliveryEstimate, setDeliveryEstimate] = useState('3–5 days');
  const [description, setDescription] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [media, setMedia] = useState<Array<{ fileId: string; type: 'image' | 'video' }>>([]);

  useEffect(() => {
    const loadProduct = async () => {
      if (!productId) return;
      const supabase = createClient();
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', productId)
        .single();

      if (error || !data) {
        alert('Product not found.');
        router.push('/admin');
        return;
      }

      const p = data as Product;
      setTitle(p.title || '');
      setBrand(p.brand || '');
      setCategory(p.category || CATEGORIES[0]);
      setSourcePlatform(p.source_platform || 'Meesho');
      setBasePrice(String(p.base_price ?? ''));
      setCompareAtPrice(p.compare_at_price ? String(p.compare_at_price) : '');
      setDeliveryEstimate(p.delivery_estimate || '3–5 days');
      setDescription(p.description || '');
      setIsActive(Boolean(p.is_active));
      setMedia(Array.isArray(p.media) ? p.media : []);
      setLoading(false);
    };

    loadProduct();
  }, [productId, router]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      if (title.trim()) {
        formData.append('label', title.trim());
      }
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      setMedia((prev) => [...prev, { fileId: data.fileId, type: 'image' }]);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from('products')
        .update({
          title: title.trim(),
          brand: brand.trim() || null,
          category,
          source_platform: sourcePlatform,
          base_price: Number(basePrice) || 0,
          compare_at_price: compareAtPrice ? Number(compareAtPrice) : null,
          delivery_estimate: deliveryEstimate.trim() || '3–5 days',
          description: description.trim(),
          is_active: isActive,
          media,
        })
        .eq('id', productId);

      if (error) throw error;
      window.dispatchEvent(
        new CustomEvent('shefinds_toast', {
          detail: { text: 'Listing updated!', type: 'success' },
        })
      );
      router.push('/admin');
      router.refresh();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Could not update product');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-16 flex items-center justify-center text-sm font-bold text-[#0F2038] gap-2">
        <Loader2 className="w-4 h-4 animate-spin text-[#E89A97]" />
        Loading listing...
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-12">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F2038] hover:text-[#E89A97]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Admin
        </Link>
        <h1 className="font-display text-2xl font-bold text-[#0F2038]">Edit Listing</h1>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white border border-slate-200/80 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4"
      >
        <div className="space-y-1">
          <label className="text-xs font-bold text-[#0F2038]">Title</label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#E89A97]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-bold text-[#0F2038]">Brand</label>
            <input
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#E89A97]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-[#0F2038]">Platform</label>
            <select
              value={sourcePlatform}
              onChange={(e) => setSourcePlatform(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#E89A97]"
            >
              <option value="Meesho">Meesho</option>
              <option value="Amazon">Amazon</option>
              <option value="Flipkart">Flipkart</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-bold text-[#0F2038]">Price (₹)</label>
            <input
              required
              type="number"
              value={basePrice}
              onChange={(e) => setBasePrice(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#E89A97]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-[#0F2038]">MRP (₹)</label>
            <input
              type="number"
              value={compareAtPrice}
              onChange={(e) => setCompareAtPrice(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#E89A97]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-[#0F2038]">Delivery</label>
            <input
              value={deliveryEstimate}
              onChange={(e) => setDeliveryEstimate(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#E89A97]"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-[#0F2038]">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#E89A97]"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-[#0F2038]">Description</label>
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#E89A97]"
          />
        </div>

        {/* Images */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-[#0F2038]">Images ({media.length})</label>
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-[#0F2038] cursor-pointer">
              {uploading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5 text-[#E89A97]" />
              )}
              {uploading ? 'Uploading...' : 'Add Image'}
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
                disabled={uploading}
              />
            </label>
          </div>
          <div className="flex flex-wrap gap-2">
            {media.map((m, idx) => (
              <div
                key={m.fileId}
                className="relative w-16 h-16 rounded-xl overflow-hidden border border-slate-200"
              >
                <img
                  src={`/api/media/${m.fileId}`}
                  alt={`Preview ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setMedia((prev) => prev.filter((_, i) => i !== idx))}
                  aria-label="Remove image"
                  className="absolute top-1 right-1 p-1 rounded-full bg-rose-600 text-white"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs font-bold text-[#0F2038]">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="rounded border-slate-300"
          />
          Active (visible to shoppers)
        </label>

        <button
          type="submit"
          disabled={saving}
          className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-2xl bg-[#0F2038] hover:bg-[#1a3152] text-white text-sm font-extrabold transition press-scale disabled:opacity-60"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4 text-[#E89A97]" />}
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}

export default function EditProductPage() {
  return (
    <Suspense
      fallback={
        <div className="py-16 flex items-center justify-center text-sm font-bold text-[#0F2038] gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-[#E89A97]" />
          Loading editor...
        </div>
      }
    >
      <EditProductContent />
    </Suspense>
  );
}