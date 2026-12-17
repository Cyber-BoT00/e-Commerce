'use client';

import { useEffect, useState, Suspense } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Clock, ShoppingCart, CheckCircle2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useCart } from '@/context/CartContext';
import type { Product, ProductVariant } from '@/types';

function getTimeLeft(expiresAt: string) {
  const diff = new Date(expiresAt).getTime() - Date.now();
  if (diff <= 0) return 'Expired';
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  return `${days}d ${hours}h left`;
}

function ProductDetailContent() {
  const { id } = useParams<{ id: string }>();
  const { addItem } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [selectedMediaIdx, setSelectedMediaIdx] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadProduct() {
      const supabase = createClient();
      const { data } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .single();

      if (data) {
        const prod = data as Product;
        setProduct(prod);
        if (prod.variants && prod.variants.length > 0) {
          setSelectedVariant(prod.variants[0]);
        }
      }
      setLoading(false);
    }

    if (id) loadProduct();
  }, [id]);

  if (loading) {
    return <div className="py-12 text-center text-gray-500">Loading product...</div>;
  }

  if (!product) {
    return (
      <div className="py-12 text-center space-y-4">
        <p className="text-gray-600">Product not found or has been removed.</p>
        <Link href="/" className="text-sm font-medium text-indigo-600 hover:underline">
          ← Back to Store
        </Link>
      </div>
    );
  }

  const currentMedia = product.media?.[selectedMediaIdx];
  const displayPrice = selectedVariant ? selectedVariant.price : product.base_price;
  const coverImage = product.media?.find((m) => m.type === 'image')?.fileId;
  const isExpired = new Date(product.expires_at).getTime() <= Date.now();

  const handleAddToCart = () => {
    addItem({
      productId: product.id,
      title: product.title,
      size: selectedVariant?.size || 'Standard',
      price: Number(displayPrice),
      qty,
      imageFileId: coverImage,
      payment_options: product.payment_options,
    });
  };

  return (
    <div className="space-y-6">
      <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-900">
        <ArrowLeft className="w-4 h-4" />
        Back to Active Deals
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-white border border-gray-200 rounded-2xl p-5 sm:p-6">
        {/* Media Gallery */}
        <div className="space-y-3">
          <div className="aspect-square bg-gray-100 rounded-xl overflow-hidden flex items-center justify-center">
            {currentMedia ? (
              currentMedia.type === 'video' ? (
                <iframe
                  src={`https://drive.google.com/file/d/${currentMedia.fileId}/preview`}
                  className="w-full h-full"
                  allow="autoplay"
                  allowFullScreen
                />
              ) : (
                <img
                  src={`/api/media/${currentMedia.fileId}`}
                  alt={product.title}
                  className="w-full h-full object-cover"
                />
              )
            ) : (
              <span className="text-gray-400 text-sm">No media available</span>
            )}
          </div>

          {product.media && product.media.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {product.media.map((m, idx) => (
                <button
                  key={m.fileId}
                  onClick={() => setSelectedMediaIdx(idx)}
                  className={`w-16 h-16 rounded-lg overflow-hidden border-2 shrink-0 ${
                    selectedMediaIdx === idx ? 'border-gray-900' : 'border-transparent'
                  }`}
                >
                  {m.type === 'video' ? (
                    <div className="w-full h-full bg-gray-900 text-white text-[10px] flex items-center justify-center font-medium">
                      VIDEO
                    </div>
                  ) : (
                    <img
                      src={`/api/media/${m.fileId}`}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Details */}
        <div className="flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium bg-gray-100 text-gray-700 px-2.5 py-1 rounded-full">
                {product.category}
              </span>
              <span className="text-xs font-semibold bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full">
                {product.source_platform}
              </span>
              <span
                className={`text-xs font-medium px-2.5 py-1 rounded-full flex items-center gap-1 ${
                  isExpired ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800'
                }`}
              >
                <Clock className="w-3 h-3" />
                {getTimeLeft(product.expires_at)}
              </span>
            </div>

            <h1 className="text-2xl font-bold text-gray-900">{product.title}</h1>

            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-bold text-gray-900">₹{displayPrice}</span>
              {product.compare_at_price && (
                <span className="text-base text-gray-400 line-through">
                  ₹{product.compare_at_price}
                </span>
              )}
            </div>

            {product.description && (
              <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">
                {product.description}
              </p>
            )}

            {/* Variants / Sizes */}
            {product.variants && product.variants.length > 0 && (
              <div className="space-y-2 pt-2">
                <label className="block text-sm font-medium text-gray-900">
                  Select Size / Option
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v) => (
                    <button
                      key={v.size}
                      onClick={() => setSelectedVariant(v)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium border transition ${
                        selectedVariant?.size === v.size
                          ? 'bg-gray-900 text-white border-gray-900'
                          : 'bg-white text-gray-800 border-gray-300 hover:border-gray-900'
                      }`}
                    >
                      {v.size} — ₹{v.price}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="space-y-2 pt-2">
              <label className="block text-sm font-medium text-gray-900">Quantity</label>
              <div className="inline-flex items-center border border-gray-300 rounded-lg">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="px-3 py-1.5 text-sm font-medium hover:bg-gray-100"
                >
                  -
                </button>
                <span className="px-4 py-1.5 text-sm font-medium">{qty}</span>
                <button
                  onClick={() => setQty((q) => q + 1)}
                  className="px-3 py-1.5 text-sm font-medium hover:bg-gray-100"
                >
                  +
                </button>
              </div>
            </div>

            {/* Allowed Payment Options */}
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 space-y-1.5">
              <p className="text-xs font-semibold text-gray-700">Available Payment Methods:</p>
              <div className="flex flex-wrap gap-3 text-xs text-gray-600">
                {product.payment_options?.upi && (
                  <span className="inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-green-600" /> UPI Payment
                  </span>
                )}
                {product.payment_options?.cod && (
                  <span className="inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-green-600" /> Cash on Delivery
                  </span>
                )}
                {product.payment_options?.online && (
                  <span className="inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-green-600" /> Online Transfer
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            onClick={handleAddToCart}
            disabled={isExpired}
            className="w-full flex items-center justify-center gap-2 bg-gray-900 text-white py-3.5 rounded-xl font-semibold hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            <ShoppingCart className="w-5 h-5" />
            {isExpired ? 'Listing Expired' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ProductDetailPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-gray-500">Loading product...</div>}>
      <ProductDetailContent />
    </Suspense>
  );
}