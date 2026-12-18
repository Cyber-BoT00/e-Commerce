'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Package,
  ShoppingBag,
  Clock,
  CheckCircle2,
  Truck,
  XCircle,
  MapPin,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { CartItem, Order } from '@/types';

const STATUS_BADGES: Record<string, { label: string; className: string; icon: React.ReactNode }> = {
  pending: {
    label: 'Pending',
    className: 'bg-amber-50 text-amber-700 border-amber-200',
    icon: <Clock className="w-3.5 h-3.5" />,
  },
  shipped: {
    label: 'Shipped',
    className: 'bg-sky-50 text-sky-700 border-sky-200',
    icon: <Truck className="w-3.5 h-3.5" />,
  },
  delivered: {
    label: 'Delivered',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: <CheckCircle2 className="w-3.5 h-3.5" />,
  },
  cancelled: {
    label: 'Cancelled',
    className: 'bg-rose-50 text-rose-700 border-rose-200',
    icon: <XCircle className="w-3.5 h-3.5" />,
  },
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(true);

  useEffect(() => {
    const supabase = createClient();

    async function loadOrders() {
      setLoading(true);
      setError('');

      const { data: authData } = await supabase.auth.getUser();
      if (!authData.user) {
        setIsLoggedIn(false);
        setLoading(false);
        return;
      }

      const { data, error: fetchError } = await supabase
        .from('orders')
        .select('*')
        .eq('user_id', authData.user.id)
        .order('created_at', { ascending: false });

      if (fetchError) {
        setError(fetchError.message);
      } else {
        setOrders((data as Order[]) || []);
      }
      setLoading(false);
    }

    loadOrders();
  }, []);

  if (loading) {
    return (
      <div className="glass-surface border border-white/80 rounded-2xl sm:rounded-3xl p-8 sm:p-12 text-center text-slate-500 text-sm">
        Loading your orders...
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className="max-w-md mx-auto glass-surface border border-white/80 rounded-2xl sm:rounded-3xl p-8 text-center shadow-md space-y-4">
        <Package className="w-10 h-10 mx-auto text-[#E89A97]" />
        <h1 className="text-xl font-extrabold text-[#0F2038]">Sign in to view orders</h1>
        <p className="text-sm text-slate-600">
          Log in with your account to track your SheFinds purchases.
        </p>
        <Link
          href="/login"
          className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#0F2038] text-white text-sm font-bold hover:bg-[#1a3152] transition"
        >
          Go to Login
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-5 pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F2038]">My Orders</h1>
          <p className="text-xs sm:text-sm text-slate-600">
            Track your recent SheFinds orders and delivery status.
          </p>
        </div>
        <span className="text-xs font-bold bg-[#E89A97]/25 text-[#0F2038] px-3 py-1 rounded-full">
          {orders.length} {orders.length === 1 ? 'Order' : 'Orders'}
        </span>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl p-4 text-sm">
          Could not load orders: {error}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="glass-surface border border-white/80 rounded-2xl sm:rounded-3xl p-8 sm:p-12 text-center shadow-sm space-y-4">
          <ShoppingBag className="w-10 h-10 mx-auto text-[#E89A97]" />
          <p className="text-[#0F2038] font-bold text-base">No orders yet</p>
          <p className="text-xs sm:text-sm text-slate-500">
            Explore our active daily deals and place your first order!
          </p>
          <Link
            href="/"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#0F2038] text-white text-sm font-bold hover:bg-[#1a3152] transition"
          >
            Browse Deals
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const statusKey = (order.status || 'pending').toLowerCase();
            const badge = STATUS_BADGES[statusKey] || STATUS_BADGES.pending;
            const orderItems = Array.isArray(order.items) ? order.items : [];
            const addr = order.shipping_address;
            const formattedAddress = [
              addr?.fullName,
              addr?.phone,
              addr?.address,
              addr?.city,
              addr?.pincode,
            ]
              .filter(Boolean)
              .join(', ');

            return (
              <div
                key={order.id}
                className="glass-surface border border-white/80 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-md space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      Order #{order.id.slice(0, 8)}
                    </p>
                    <p className="text-xs text-slate-500">
                      {new Date(order.created_at).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full border ${badge.className}`}
                  >
                    {badge.icon}
                    {badge.label}
                  </span>
                </div>

                {orderItems.length > 0 && (
                  <div className="space-y-2">
                    {orderItems.map((item: CartItem, idx: number) => {
                      const imgId = item.imageFileId || item.imageId;
                      return (
                        <div
                          key={`${order.id}-${idx}`}
                          className="flex items-center justify-between gap-3 bg-white/80 border border-slate-100 rounded-xl p-2.5"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {imgId ? (
                              <img
                                src={`/api/media/${imgId}`}
                                alt={item.title}
                                className="w-12 h-12 rounded-lg object-cover shrink-0 bg-slate-100"
                              />
                            ) : (
                              <div className="w-12 h-12 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                                <ShoppingBag className="w-4 h-4 text-slate-400" />
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-[#0F2038] truncate">
                                {item.title}
                                {item.size ? ` (${item.size})` : ''}
                              </p>
                              <p className="text-xs text-slate-500">
                                Qty: {item.qty} × ₹{item.price}
                              </p>
                            </div>
                          </div>
                          <p className="text-sm font-extrabold text-[#0F2038] shrink-0">
                            ₹{item.qty * item.price}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}

                {formattedAddress && (
                  <p className="inline-flex items-start gap-1.5 text-xs text-slate-600 bg-slate-50/80 border border-slate-100 rounded-xl p-2.5">
                    <MapPin className="w-3.5 h-3.5 text-[#E89A97] shrink-0 mt-0.5" />
                    <span>{formattedAddress}</span>
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs sm:text-sm">
                  <span className="text-slate-500 font-medium">
                    Payment:{' '}
                    <strong className="text-[#0F2038]">
                      {order.payment_method || 'COD / UPI'}
                    </strong>
                  </span>
                  <span className="text-base font-extrabold text-[#0F2038]">
                    Total: ₹
                    {order.total_amount ??
                      orderItems.reduce((sum, i) => sum + i.price * i.qty, 0)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}