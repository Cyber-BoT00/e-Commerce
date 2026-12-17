'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Upload, Plus, Trash2, ArrowLeft } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { Platform, ProductMedia, ProductVariant } from '@/types';

export default function NewProductPage() {
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Fashion');
  const [platform, setPlatform] = useState<Platform>('Meesho');
  const [sourceUrl, setSourceUrl] = useState('');
  const [basePrice, setBasePrice] = useState('');
  const [compareAtPrice, setCompareAtPrice] = useState('');
  const [activeDays, setActiveDays] = useState('7');

  const [paymentOptions, setPaymentOptions] = useState({
    cod: true,
    upi: true,
    online: false,
  });

  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [media, setMedia] = useState<ProductMedia[]>([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    setError(null);

    try {
      for (const file of Array.from(files)) {
        const formData = new FormData();
        formData.append('file', file);

        const res = await fetch('/api/drive/upload', {
          method: 'POST',
          body: formData,
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Upload failed');

        setMedia((prev) => [...prev, { fileId: data.fileId, type: data.type }]);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to upload media to Google Drive');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const addVariant = () => {
    setVariants((prev) => [...prev, { size: '', price: Number(basePrice) || 0, stock: 10 }]);
  };

  const updateVariant = (idx: number, field: keyof ProductVariant, value: string | number) => {
    setVariants((prev) =>
      prev.map((v, i) => (i === idx ? { ...v, [field]: value } : v))
    );
  };

  const removeVariant = (idx: number) => {
    setVariants((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const supabase = createClient();
    const days = Math.max(1, parseInt(activeDays, 10) || 7);
    const now = new Date();
    const expiresAt = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

    const { error: insertError } = await supabase.from('products').insert({
      title,
      description,
      category,
      source_platform: platform,
      source_url: sourceUrl || null,
      base_price: Number(basePrice),
      compare_at_price: compareAtPrice ? Number(compareAtPrice) : null,
      variants: variants.filter((v) => v.size.trim() !== ''),
      payment_options: paymentOptions,
      media,
      active_days: days,
      published_at: now.toISOString(),
      expires_at: expiresAt.toISOString(),
      is_active: true,
    });

    if (insertError) {
      setError(insertError.message);
      setSaving(false);
      return;
    }

    router.push('/admin');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link href="/admin" className="inline-flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-900">
        <ArrowLeft className="w-4 h-4" />
        Back to Admin
      </Link>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-gray-200 rounded-2xl p-6 space-y-6"
      >
        <h1 className="text-xl font-bold text-gray-900">Publish New Product</h1>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg p-3">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Product Title</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Men's Oversized Cotton T-Shirt"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white text-gray-900"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Material, delivery time, return info..."
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white text-gray-900"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <input
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Fashion, Electronics, Home..."
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white text-gray-900"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Source Platform</label>
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value as Platform)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white text-gray-900"
            >
              <option value="Meesho">Meesho</option>
              <option value="Amazon">Amazon</option>
              <option value="Flipkart">Flipkart</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Original Resell Link (Admin Reference)
            </label>
            <input
              type="url"
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              placeholder="https://www.meesho.com/..."
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white text-gray-900"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Selling Price (₹)</label>
            <input
              required
              type="number"
              min="1"
              value={basePrice}
              onChange={(e) => setBasePrice(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white text-gray-900"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Compare-at MRP (₹, optional)
            </label>
            <input
              type="number"
              min="1"
              value={compareAtPrice}
              onChange={(e) => setCompareAtPrice(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white text-gray-900"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Active Days (Auto-expires after)
            </label>
            <input
              required
              type="number"
              min="1"
              max="365"
              value={activeDays}
              onChange={(e) => setActiveDays(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white text-gray-900"
            />
          </div>
        </div>

        {/* Payment Options */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Allowed Payment Options
          </label>
          <div className="flex flex-wrap gap-5 text-sm">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={paymentOptions.upi}
                onChange={(e) => setPaymentOptions((p) => ({ ...p, upi: e.target.checked }))}
              />
              UPI Payment
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={paymentOptions.cod}
                onChange={(e) => setPaymentOptions((p) => ({ ...p, cod: e.target.checked }))}
              />
              Cash on Delivery (COD)
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={paymentOptions.online}
                onChange={(e) => setPaymentOptions((p) => ({ ...p, online: e.target.checked }))}
              />
              Online Transfer
            </label>
          </div>
        </div>

        {/* Variants */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-gray-700">Sizes / Variants (optional)</label>
            <button
              type="button"
              onClick={addVariant}
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline"
            >
              <Plus className="w-3.5 h-3.5" /> Add Variant
            </button>
          </div>
          {variants.map((v, idx) => (
            <div key={idx} className="grid grid-cols-4 gap-2 items-center">
              <input
                placeholder="Size (e.g. M)"
                value={v.size}
                onChange={(e) => updateVariant(idx, 'size', e.target.value)}
                className="border border-gray-300 rounded-lg px-2.5 py-1.5 text-sm bg-white text-gray-900"
              />
              <input
                type="number"
                placeholder="Price ₹"
                value={v.price}
                onChange={(e) => updateVariant(idx, 'price', Number(e.target.value))}
                className="border border-gray-300 rounded-lg px-2.5 py-1.5 text-sm bg-white text-gray-900"
              />
              <input
                type="number"
                placeholder="Stock"
                value={v.stock}
                onChange={(e) => updateVariant(idx, 'stock', Number(e.target.value))}
                className="border border-gray-300 rounded-lg px-2.5 py-1.5 text-sm bg-white text-gray-900"
              />
              <button
                type="button"
                onClick={() => removeVariant(idx)}
                className="text-red-500 justify-self-center"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        {/* Google Drive Media Uploader with Live Previews */}
        <div className="space-y-3">
          <label className="block text-sm font-medium text-gray-700">
            Product Images & Videos (Saved to Google Drive)
          </label>
          <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl p-6 cursor-pointer hover:bg-gray-50">
            <Upload className="w-6 h-6 text-gray-400 mb-2" />
            <span className="text-sm text-gray-600">
              {uploading ? 'Uploading to Google Drive...' : 'Click to select images or videos'}
            </span>
            <input
              type="file"
              multiple
              accept="image/*,video/*"
              onChange={handleFileUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>

          {media.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {media.map((m, idx) => (
                <div
                  key={m.fileId}
                  className="relative group bg-gray-100 border border-gray-200 rounded-xl overflow-hidden aspect-square"
                >
                  {m.type === 'video' ? (
                    <iframe
                      src={`https://drive.google.com/file/d/${m.fileId}/preview`}
                      className="w-full h-full pointer-events-none"
                    />
                  ) : (
                    <img
                      src={`/api/media/${m.fileId}`}
                      alt={`Preview ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  )}
                  <span className="absolute bottom-1.5 left-1.5 bg-black/70 text-white text-[10px] font-medium px-2 py-0.5 rounded">
                    {m.type.toUpperCase()}
                  </span>
                  <button
                    type="button"
                    onClick={() => setMedia((prev) => prev.filter((_, i) => i !== idx))}
                    className="absolute top-1.5 right-1.5 bg-white/90 hover:bg-red-500 hover:text-white text-red-600 p-1.5 rounded-lg shadow-sm transition"
                    title="Remove"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={saving || uploading}
          className="w-full bg-gray-900 text-white py-3 rounded-xl font-semibold hover:bg-gray-800 disabled:opacity-50"
        >
          {saving ? 'Publishing...' : 'Publish Product'}
        </button>
      </form>
    </div>
  );
}