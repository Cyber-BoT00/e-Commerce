'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, ClipboardList, Trash2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { Product } from '@/types';

export default function AdminDashboardPage() {
  const supabase = createClient();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const loadProducts = async () => {
    const { data } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });
    setProducts((data || []) as Product[]);
    setLoading(false);
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const toggleActive = async (id: string, current: boolean) => {
    await supabase.from('products').update({ is_active: !current }).eq('id', id);
    loadProducts();
  };

  const deleteProduct = async (id: string) => {
    if (!confirm('Delete this product listing?')) return;
    await supabase.from('products').delete().eq('id', id);
    loadProducts();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-sm text-gray-500">Manage resell listings, expiry timers, and orders.</p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1.5 bg-white border border-gray-300 text-gray-900 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50"
          >
            <ClipboardList className="w-4 h-4" />
            Orders
          </Link>
          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-1.5 bg-gray-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-800"
          >
            <Plus className="w-4 h-4" />
            Add Product
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="py-10 text-center text-gray-500">Loading listings...</div>
      ) : products.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-10 text-center text-gray-500">
          No products published yet. Click <strong>Add Product</strong> to create your first listing.
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 border-b text-xs uppercase text-gray-600">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Platform</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Expires</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {products.map((p) => {
                const expired = new Date(p.expires_at).getTime() <= Date.now();
                return (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-medium text-gray-900">{p.title}</td>
                    <td className="px-4 py-3 text-gray-600">{p.source_platform}</td>
                    <td className="px-4 py-3 font-medium">₹{p.base_price}</td>
                    <td className="px-4 py-3 text-gray-600">
                      {new Date(p.expires_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      {expired ? (
                        <span className="text-xs font-medium bg-red-100 text-red-700 px-2 py-0.5 rounded-full">
                          Expired
                        </span>
                      ) : p.is_active ? (
                        <span className="text-xs font-medium bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                          Live
                        </span>
                      ) : (
                        <span className="text-xs font-medium bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                          Hidden
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right space-x-2">
                      <button
                        onClick={() => toggleActive(p.id, p.is_active)}
                        className="text-xs font-medium text-indigo-600 hover:underline"
                      >
                        {p.is_active ? 'Hide' : 'Show'}
                      </button>
                      <button
                        onClick={() => deleteProduct(p.id)}
                        className="text-red-500 hover:text-red-700 inline-flex items-center"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}