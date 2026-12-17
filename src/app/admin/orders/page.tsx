'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { Order } from '@/types';

const STATUS_OPTIONS: Order['status'][] = [
  'pending',
  'verified',
  'shipped',
  'delivered',
  'cancelled',
];

export default function AdminOrdersPage() {
  const supabase = createClient();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    const { data } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });
    setOrders((data || []) as Order[]);
    setLoading(false);
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const updateStatus = async (orderId: string, status: Order['status']) => {
    await supabase.from('orders').update({ status }).eq('id', orderId);
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
  };

  return (
    <div className="space-y-6">
      <Link href="/admin" className="inline-flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-900">
        <ArrowLeft className="w-4 h-4" />
        Back to Admin
      </Link>

      <h1 className="text-2xl font-bold text-gray-900">Customer Orders</h1>

      {loading ? (
        <div className="py-10 text-center text-gray-500">Loading orders...</div>
      ) : orders.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-10 text-center text-gray-500">
          No customer orders yet.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    {order.shipping_address.fullName} — {order.shipping_address.phone}
                  </p>
                  <p className="text-xs text-gray-500">
                    {order.shipping_address.address}, {order.shipping_address.city} -{' '}
                    {order.shipping_address.pincode}
                  </p>
                </div>

                <select
                  value={order.status}
                  onChange={(e) => updateStatus(order.id, e.target.value as Order['status'])}
                  className="border border-gray-300 rounded-lg px-3 py-1.5 text-xs font-semibold uppercase bg-white text-gray-900"
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1 text-sm">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between">
                    <span className="text-gray-700">
                      {item.title} ({item.size}) × {item.qty}
                    </span>
                    <span className="font-medium">₹{item.price * item.qty}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap justify-between items-center pt-2 border-t text-sm">
                <span className="text-gray-600">
                  Method: <strong className="text-gray-900">{order.payment_method}</strong>
                  {order.upi_ref_id && (
                    <span className="ml-2 font-mono text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
                      UTR: {order.upi_ref_id}
                    </span>
                  )}
                </span>
                <span className="font-bold text-gray-900">Total: ₹{order.total_amount}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}