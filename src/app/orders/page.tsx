'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import type { Order } from '@/types';

const STATUS_STYLE: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800',
  verified: 'bg-blue-100 text-blue-800',
  shipped: 'bg-indigo-100 text-indigo-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-700',
};

export default function OrdersPage() {
  const supabase = createClient();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [signedIn, setSignedIn] = useState(true);

  useEffect(() => {
    async function loadOrders() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setSignedIn(false);
        setLoading(false);
        return;
      }

      const { data } = await supabase
        .from('orders')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      setOrders((data || []) as Order[]);
      setLoading(false);
    }

    loadOrders();
  }, [supabase]);

  if (loading) return <div className="py-12 text-center text-gray-500">Loading your orders...</div>;

  if (!signedIn) {
    return (
      <div className="max-w-md mx-auto bg-white border border-gray-200 rounded-2xl p-8 text-center mt-8 space-y-4">
        <p className="text-gray-600">Sign in to view your orders.</p>
        <Link href="/login?next=/orders" className="inline-block bg-gray-900 text-white px-5 py-2 rounded-lg text-sm font-medium">
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">My Orders</h1>

      {orders.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-10 text-center text-gray-500">
          You have not placed any orders yet.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="bg-white border border-gray-200 rounded-xl p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
                <div>
                  <p className="text-xs text-gray-500">
                    Order ID: <span className="font-mono text-gray-700">{order.id.slice(0, 8)}</span>
                  </p>
                  <p className="text-xs text-gray-400">
                    {new Date(order.created_at).toLocaleString()}
                  </p>
                </div>
                <span className={`text-xs font-semibold uppercase px-2.5 py-1 rounded-full ${STATUS_STYLE[order.status] || 'bg-gray-100'}`}>
                  {order.status}
                </span>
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
                <span className="text-gray-500">
                  Payment: <strong className="text-gray-800">{order.payment_method}</strong>
                  {order.upi_ref_id && ` (UTR: ${order.upi_ref_id})`}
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