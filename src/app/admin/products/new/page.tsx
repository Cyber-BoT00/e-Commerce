'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Plus,
  Trash2,
  Upload,
  CheckCircle2,
  PackagePlus,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { CATEGORY_TEMPLATES, getCategoryTemplate } from '@/lib/categories';
import type { ProductMedia, ProductVariant } from '@/types';

// Safe ID generator that works on both HTTP local IP (Android Wi-Fi test) and HTTPS Vercel
const makeId = () =>
  typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

export default function NewProductPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  // Core Info
  const [title, setTitle] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState(CATEGORY_TEMPLATES[0].name);
  const [subCategory, setSubCategory] = useState(CATEGORY_TEMPLATES[0].subCategories[0]);
  const [sourcePlatform, setSourcePlatform] = useState<'Meesho' | 'Amazon' | 'Flipkart' | 'Other'>('Meesho');
  const [description, setDescription] = useState('');
  const [basePrice, setBasePrice] = useState('');
  const [compareAtPrice, setCompareAtPrice] = useState('');
  const [stockCount, setStockCount] = useState('15');
  const [daysActive, setDaysActive] = useState('7');

  // Trust & Shipping Info
  const [deliveryEstimate, setDeliveryEstimate] = useState('3-5 business days');
  const [returnPolicy, setReturnPolicy] = useState('7 days easy return & exchange');
  const [warranty, setWarranty] = useState('No warranty');
  const [originCountry, setOriginCountry] = useState('India');

  // Dynamic Specs, Highlights, Variants & Media
  const [specs, setSpecs] = useState<Record<string, string>>({});
  const [highlights, setHighlights] = useState<string[]>(['']);
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [media, setMedia] = useState<ProductMedia[]>([]);

  const template = getCategoryTemplate(category);

  const handleCategoryChange = (nextCat: string) => {
    setCategory(nextCat);
    const tpl = getCategoryTemplate(nextCat);
    setSubCategory(tpl.subCategories[0] || '');
    setSpecs({});
  };

  // Variants CRUD
  const addVariant = () => {
    setVariants((prev) => [
      ...prev,
      {
        id: makeId(),
        label: '',
        color: '',
        price: Number(basePrice) || 0,
        compareAt: compareAtPrice ? Number(compareAtPrice) : undefined,
        stock: 10,
      },
    ]);
  };

  const updateVariant = (id: string, field: keyof ProductVariant, value: string | number) => {
    setVariants((prev) =>
      prev.map((v) => (v.id === id ? { ...v, [field]: value } : v))
    );
  };

  const removeVariant = (id: string) => {
    setVariants((prev) => prev.filter((v) => v.id !== id));
  };

  // Media Upload (uses your existing /api/upload route)
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    setError('');
    try {
      const uploaded: ProductMedia[] = [];
      for (const file of Array.from(files)) {
        const formData = new FormData();
        formData.append('file', file);
        const res = await fetch('/api/upload', { method: 'POST', body: formData });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Upload failed');
        uploaded.push({
          fileId: data.fileId,
          type: file.type.startsWith('video/') ? 'video' : 'image',
        });
      }
      setMedia((prev) => [...prev, ...uploaded]);
    } catch (err: any) {
      setError(err.message || 'Failed to upload media');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const supabase = createClient();
      const expiresAt = new Date(
        Date.now() + Number(daysActive || 7) * 24 * 60 * 60 * 1000
      ).toISOString();

      const cleanHighlights = highlights.map((h) => h.trim()).filter(Boolean);
      const cleanSpecs: Record<string, string> = {};
      Object.entries(specs).forEach(([k, v]) => {
        if (v.trim()) cleanSpecs[k] = v.trim();
      });

      const cleanVariants = variants
        .filter((v) => v.label.trim() && v.price > 0)
        .map((v) => ({
          ...v,
          label: v.label.trim(),
          color: v.color?.trim() || undefined,
        }));

      const { error: insertError } = await supabase.from('products').insert({
        title: title.trim(),
        brand: brand.trim() || null,
        category,
        sub_category: subCategory || null,
        source_platform: sourcePlatform,
        description: description.trim(),
        base_price: Number(basePrice),
        compare_at_price: compareAtPrice ? Number(compareAtPrice) : null,
        stock_count: Number(stockCount) || 0,
        delivery_estimate: deliveryEstimate.trim(),
        return_policy: returnPolicy.trim(),
        warranty: warranty.trim() || null,
        origin_country: originCountry.trim() || 'India',
        highlights: cleanHighlights,
        specifications: cleanSpecs,
        variants: cleanVariants,
        media,
        is_active: true,
        expires_at: expiresAt,
      });

      if (insertError) throw insertError;
      router.push('/admin');
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Could not save product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5 pb-12">
      <div className="flex items-center justify-between">
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F2038] hover:text-[#E89A97] transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Admin
        </Link>
        <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-[#E89A97]/20 text-[#0F2038] px-3 py-1 rounded-full">
          <PackagePlus className="w-3.5 h-3.5 text-[#E89A97]" />
          New Product Listing
        </span>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl p-3.5 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* 1. Basic Details */}
        <section className="glass-surface border border-white/80 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-md space-y-4">
          <h2 className="text-lg font-extrabold text-[#0F2038]">1. Basic Details</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-600 mb-1">Product Title *</label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Floral Cotton Anarkali Kurti with Dupatta"
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#E89A97]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Brand Name</label>
              <input
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="e.g. SheFinds Select / Libas"
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#E89A97]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Source Platform *</label>
              <select
                value={sourcePlatform}
                onChange={(e) => setSourcePlatform(e.target.value as any)}
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#E89A97]"
              >
                <option value="Meesho">Meesho</option>
                <option value="Amazon">Amazon</option>
                <option value="Flipkart">Flipkart</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Category *</label>
              <select
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#E89A97]"
              >
                {CATEGORY_TEMPLATES.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Sub-Category</label>
              <select
                value={subCategory}
                onChange={(e) => setSubCategory(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#E89A97]"
              >
                {template.subCategories.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-600 mb-1">Full Description *</label>
              <textarea
                required
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Write a clear, genuine description covering feel, styling, and what makes it worth buying..."
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#E89A97]"
              />
            </div>
          </div>
        </section>

        {/* 2. Pricing, Stock & Deal Timer */}
        <section className="glass-surface border border-white/80 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-md space-y-4">
          <h2 className="text-lg font-extrabold text-[#0F2038]">2. Default Pricing & Stock</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Selling Price (₹) *</label>
              <input
                required
                type="number"
                value={basePrice}
                onChange={(e) => setBasePrice(e.target.value)}
                placeholder="499"
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">MRP (₹)</label>
              <input
                type="number"
                value={compareAtPrice}
                onChange={(e) => setCompareAtPrice(e.target.value)}
                placeholder="999"
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Total Stock</label>
              <input
                type="number"
                value={stockCount}
                onChange={(e) => setStockCount(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Active Days *</label>
              <input
                required
                type="number"
                min={1}
                value={daysActive}
                onChange={(e) => setDaysActive(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
              />
            </div>
          </div>
        </section>

        {/* 3. Variants (Optional Different Prices) */}
        <section className="glass-surface border border-white/80 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-md space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-extrabold text-[#0F2038]">3. Variants & Different Prices</h2>
              <p className="text-xs text-slate-500">
                Optional: add {template.variantLabelHint} with different prices or stock.
              </p>
            </div>
            <button
              type="button"
              onClick={addVariant}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-[#0F2038] text-white hover:bg-[#1a3152] transition"
            >
              <Plus className="w-3.5 h-3.5 text-[#E89A97]" /> Add Variant
            </button>
          </div>

          {variants.length === 0 ? (
            <p className="text-xs text-slate-400 italic">
              No extra variants added yet. Customers will buy using the default price above.
            </p>
          ) : (
            <div className="space-y-2.5">
              {variants.map((v) => (
                <div
                  key={v.id}
                  className="grid grid-cols-2 sm:grid-cols-12 gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200/80 items-end"
                >
                  <div className="col-span-2 sm:col-span-4">
                    <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Option Label</label>
                    <input
                      value={v.label}
                      onChange={(e) => updateVariant(v.id, 'label', e.target.value)}
                      placeholder={template.variantPlaceholder}
                      className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Price (₹)</label>
                    <input
                      type="number"
                      value={v.price || ''}
                      onChange={(e) => updateVariant(v.id, 'price', Number(e.target.value))}
                      className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-bold text-slate-500 mb-0.5">MRP (₹)</label>
                    <input
                      type="number"
                      value={v.compareAt || ''}
                      onChange={(e) => updateVariant(v.id, 'compareAt', Number(e.target.value))}
                      className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Stock</label>
                    <input
                      type="number"
                      value={v.stock}
                      onChange={(e) => updateVariant(v.id, 'stock', Number(e.target.value))}
                      className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div className="col-span-2 sm:col-span-2 flex justify-end">
                    <button
                      type="button"
                      onClick={() => removeVariant(v.id)}
                      className="inline-flex items-center justify-center p-2 rounded-lg text-rose-600 hover:bg-rose-100 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 4. Category Specifications */}
        <section className="glass-surface border border-white/80 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-md space-y-4">
          <h2 className="text-lg font-extrabold text-[#0F2038]">
            4. {category} Specifications
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {template.specKeys.map((key) => (
              <div key={key}>
                <label className="block text-xs font-bold text-slate-600 mb-1">{key}</label>
                <input
                  value={specs[key] || ''}
                  onChange={(e) => setSpecs((prev) => ({ ...prev, [key]: e.target.value }))}
                  placeholder={`Enter ${key.toLowerCase()}`}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                />
              </div>
            ))}
          </div>
        </section>

        {/* 5. Key Highlights */}
        <section className="glass-surface border border-white/80 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-md space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-[#0F2038]">5. Key Highlights</h2>
            <button
              type="button"
              onClick={() => setHighlights((prev) => [...prev, ''])}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#0F2038] bg-[#E89A97]/25 px-2.5 py-1.5 rounded-lg"
            >
              <Plus className="w-3.5 h-3.5" /> Add Bullet
            </button>
          </div>
          {highlights.map((h, i) => (
            <div key={i} className="flex items-center gap-2">
              <input
                value={h}
                onChange={(e) =>
                  setHighlights((prev) => prev.map((item, idx) => (idx === i ? e.target.value : item)))
                }
                placeholder="e.g. Soft breathable pure cotton for all-day comfort"
                className="flex-1 border border-slate-200 rounded-xl px-3 py-2 text-sm"
              />
              {highlights.length > 1 && (
                <button
                  type="button"
                  onClick={() => setHighlights((prev) => prev.filter((_, idx) => idx !== i))}
                  className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </section>

        {/* 6. Shipping, Returns & Warranty */}
        <section className="glass-surface border border-white/80 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-md space-y-3">
          <h2 className="text-lg font-extrabold text-[#0F2038]">6. Delivery, Returns & Trust</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Delivery Estimate</label>
              <input
                value={deliveryEstimate}
                onChange={(e) => setDeliveryEstimate(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Return Policy</label>
              <input
                value={returnPolicy}
                onChange={(e) => setReturnPolicy(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Warranty</label>
              <input
                value={warranty}
                onChange={(e) => setWarranty(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Country of Origin</label>
              <input
                value={originCountry}
                onChange={(e) => setOriginCountry(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
              />
            </div>
          </div>
        </section>

        {/* 7. Product Media */}
        <section className="glass-surface border border-white/80 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-md space-y-3">
          <h2 className="text-lg font-extrabold text-[#0F2038]">7. Photos & Videos</h2>
          <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 hover:border-[#E89A97] rounded-2xl p-6 cursor-pointer transition bg-white/60">
            <Upload className="w-6 h-6 text-[#0F2038] mb-1.5" />
            <span className="text-sm font-semibold text-[#0F2038]">
              {uploading ? 'Uploading to Google Drive...' : 'Tap to upload images or videos'}
            </span>
            <input
              type="file"
              multiple
              accept="image/*,video/*"
              onChange={handleFileUpload}
              className="hidden"
              disabled={uploading}
            />
          </label>
          {media.length > 0 && (
            <div className="flex flex-wrap gap-2.5 pt-1">
              {media.map((m, idx) => (
                <div key={idx} className="relative w-20 h-20 rounded-xl overflow-hidden border border-slate-200">
                  <img src={`/api/media/${m.fileId}`} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setMedia((prev) => prev.filter((_, i) => i !== idx))}
                    className="absolute top-1 right-1 bg-white/90 text-rose-600 rounded-full p-1"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <button
          type="submit"
          disabled={loading || uploading}
          className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-[#0F2038] text-white font-bold shadow-lg shadow-slate-300/60 hover:bg-[#1a3152] disabled:opacity-60 transition"
        >
          <CheckCircle2 className="w-5 h-5 text-[#E89A97]" />
          {loading ? 'Publishing Product...' : 'Publish Product Live'}
        </button>
      </form>
    </div>
  );
}