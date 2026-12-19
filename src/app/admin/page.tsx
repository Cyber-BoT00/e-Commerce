'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Plus,
  Pencil,
  Trash2,
  ExternalLink,
  Search,
  Loader2,
  Package,
  Clock,
  RefreshCw,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { Product } from '@/types';

type AdminTab = 'active' | 'expired' | 'hidden';

export default function AdminDashboardPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('active');
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadProducts = async () => {
    setLoading(true);
    const supabase = createClient();
    const { data } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    setProducts((data as Product[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const isExpired = (p: Product) => {
    if (!p.expires_at) return false;
    return new Date(p.expires_at).getTime() <= Date.now();
  };

  const activeList = products.filter((p) => p.is_active && !isExpired(p));
  const expiredList = products.filter((p) => isExpired(p));
  const hiddenList = products.filter((p) => !p.is_active && !isExpired(p));

  const currentTabProducts =
    activeTab === 'active'
      ? activeList
      : activeTab === 'expired'
      ? expiredList
      : hiddenList;

  const filtered = currentTabProducts.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      p.title.toLowerCase().includes(q) ||
      (p.brand || '').toLowerCase().includes(q) ||
      (p.category || '').toLowerCase().includes(q)
    );
  });

  const handleExtend = async (product: Product, days = 7) => {
    setBusyId(product.id);
    const supabase = createClient();
    const nextExpiry = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

    const { error } = await supabase
      .from('products')
      .update({ expires_at: nextExpiry, is_active: true })
      .eq('id', product.id);

    if (error) {
      alert(error.message);
    } else {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === product.id ? { ...p, expires_at: nextExpiry, is_active: true } : p
        )
      );
      window.dispatchEvent(
        new CustomEvent('shefinds_toast', {
          detail: { text: `Extended "${product.title}" by ${days} days!`, type: 'success' },
        })
      );
    }
    setBusyId(null);
  };

  const handleDelete = async (id: string, title: string) => {
    if (
      !confirm(
        `Remove "${title}" from the store?\n(Your Google Drive folder and backup files will NEVER be deleted.)`
      )
    )
      return;

    setBusyId(id);
    const supabase = createClient();
    const { error } = await supabase.from('products').delete().eq('id', id);

    if (error) {
      alert(error.message);
    } else {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      window.dispatchEvent(
        new CustomEvent('shefinds_toast', {
          detail: { text: 'Listing removed (Drive archive preserved)', type: 'success' },
        })
      );
    }
    setBusyId(null);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F2038] flex items-center gap-2">
            <Package className="w-6 h-6 text-[#E89A97]" />
            Admin Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            {activeList.length} live · {expiredList.length} expired · {hiddenList.length} hidden
          </p>
        </div>

        <Link
          href="/admin/products/new"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-[#0F2038] hover:bg-[#1a3152] text-white text-xs sm:text-sm font-extrabold shadow-md transition press-scale"
        >
          <Plus className="w-4 h-4 text-[#E89A97]" />
          Add New Product
        </Link>
      </div>

      {/* Tabs + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex bg-slate-100 p-1 rounded-2xl w-fit">
          <button
            type="button"
            onClick={() => setActiveTab('active')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition ${
              activeTab === 'active'
                ? 'bg-white text-[#0F2038] shadow-sm'
                : 'text-slate-500 hover:text-[#0F2038]'
            }`}
          >
            Active ({activeList.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('expired')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition inline-flex items-center gap-1.5 ${
              activeTab === 'expired'
                ? 'bg-rose-500 text-white shadow-sm'
                : 'text-slate-500 hover:text-rose-600'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            Expired ({expiredList.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('hidden')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition ${
              activeTab === 'hidden'
                ? 'bg-white text-[#0F2038] shadow-sm'
                : 'text-slate-500 hover:text-[#0F2038]'
            }`}
          >
            Hidden ({hiddenList.length})
          </button>
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search listings..."
            className="w-full border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#E89A97]"
          />
        </div>
      </div>

      {/* Listings */}
      {loading ? (
        <div className="py-16 flex items-center justify-center gap-2 text-sm font-bold text-[#0F2038]">
          <Loader2 className="w-4 h-4 animate-spin text-[#E89A97]" />
          Loading listings...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-10 text-center space-y-1.5 shadow-sm">
          <p className="text-sm font-bold text-[#0F2038]">
            {activeTab === 'expired'
              ? 'No expired listings right now'
              : activeTab === 'hidden'
              ? 'No hidden listings'
              : 'No active listings found'}
          </p>
          <p className="text-xs text-slate-500">
            {activeTab === 'expired'
              ? 'When a product passes its active days, it automatically hides from shoppers and appears here.'
              : 'Add a new product or adjust your search.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((product) => {
            const firstImg = product.media?.find((m) => m.type === 'image');
            const expired = isExpired(product);
            const expiryText = product.expires_at
              ? new Date(product.expires_at).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })
              : 'No expiry';

            return (
              <div
                key={product.id}
                className="bg-white border border-slate-200/80 rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm hover:border-[#E89A97]/60 transition"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                    {firstImg ? (
                      <img
                        src={`/api/media/${firstImg.fileId}`}
                        alt={product.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[10px] text-slate-400">
                        No Image
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#E89A97]">
                        {product.category}
                      </span>
                      {expired ? (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-600">
                          Expired ({expiryText})
                        </span>
                      ) : product.is_active ? (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                          Active · Ends {expiryText}
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                          Hidden
                        </span>
                      )}
                    </div>

                    <h2 className="text-sm font-extrabold text-[#0F2038] truncate">
                      {product.title}
                    </h2>
                    <p className="text-xs font-bold text-slate-600">
                      ₹{product.base_price}{' '}
                      {product.compare_at_price && product.compare_at_price > product.base_price && (
                        <span className="text-slate-400 line-through font-normal">
                          ₹{product.compare_at_price}
                        </span>
                      )}{' '}
                      · <span className="font-normal text-slate-500">{product.source_platform}</span>
                    </p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center flex-wrap gap-2 shrink-0">
                  {expired && (
                    <button
                      type="button"
                      disabled={busyId === product.id}
                      onClick={() => handleExtend(product, 7)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition disabled:opacity-50"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Extend +7d
                    </button>
                  )}

                  <Link
                    href={`/admin/products/${product.id}/edit`}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0F2038] text-xs font-bold transition"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </Link>

                  <Link
                    href={`/product/${product.id}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white border border-slate-200 hover:border-[#E89A97] text-[#0F2038] text-xs font-bold transition"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    View
                  </Link>

                  <button
                    type="button"
                    disabled={busyId === product.id}
                    onClick={() => handleDelete(product.id, product.title)}
                    aria-label="Remove listing"
                    className="inline-flex items-center justify-center p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 transition disabled:opacity-50"
                  >
                    {busyId === product.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}