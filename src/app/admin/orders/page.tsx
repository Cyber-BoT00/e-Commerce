'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Package,
  Clock,
  CheckCircle2,
  Truck,
  XCircle,
  ShoppingBag,
  Phone,
  MapPin,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { CartItem, Order } from '@/types';

const STATUS_OPTIONS = ['pending', 'shipped', 'delivered', 'cancelled'] as const;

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

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const supabase = createClient();

  async function loadOrders() {
    setLoading(true);
    setError('');
    const { data, error: fetchError } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
    } else {
      setOrders((data as Order[]) || []);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadOrders();
  }, []);

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    setUpdatingId(orderId);
    const { error: updateError } = await supabase
      .from('orders')
      .update({ status: newStatus })
      .eq('id', orderId);

    if (updateError) {
      setError(updateError.message);
    } else {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
      );
    }
    setUpdatingId(null);
  };

  if (loading) {
    return (
      <div className="glass-surface border border-white/80 rounded-2xl sm:rounded-3xl p-8 sm:p-12 text-center text-slate-500 text-sm">
        Loading customer orders...
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-5 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#0F2038] hover:text-[#E89A97] transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Admin Dashboard
          </Link>
          <h1 className="text-2xl font-extrabold text-[#0F2038]">Manage Orders</h1>
        </div>
        <span className="text-xs font-bold bg-[#E89A97]/25 text-[#0F2038] px-3 py-1.5 rounded-full">
          {orders.length} Total {orders.length === 1 ? 'Order' : 'Orders'}
        </span>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl p-4 text-sm">
          {error}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="glass-surface border border-white/80 rounded-2xl sm:rounded-3xl p-10 text-center space-y-3">
          <Package className="w-10 h-10 mx-auto text-[#E89A97]" />
          <p className="font-bold text-[#0F2038]">No orders placed yet</p>
          <p className="text-xs sm:text-sm text-slate-500">
            New customer orders will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const statusKey = (order.status || 'pending').toLowerCase();
            const badge = STATUS_BADGES[statusKey] || STATUS_BADGES.pending;
            const orderItems = Array.isArray(order.items) ? order.items : [];
            const addr = order.shipping_address;
            const displayName = addr?.fullName || order.customer_name || 'Customer';
            const displayPhone = addr?.phone || order.customer_phone || '';
            const addressLine = [addr?.address, addr?.city, addr?.pincode]
              .filter(Boolean)
              .join(', ');

            return (
              <div
                key={order.id}
                className="glass-surface border border-white/80 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-md space-y-4"
              >
                {/* Order Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <p className="text-xs font-extrabold text-[#0F2038]">
                      Order #{order.id.slice(0, 8)}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {new Date(order.created_at).toLocaleString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full border ${badge.className}`}
                    >
                      {badge.icon}
                      {badge.label}
                    </span>

                    <select
                      value={statusKey}
                      disabled={updatingId === order.id}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      className="text-xs font-bold border border-slate-200 rounded-xl px-2.5 py-1.5 bg-white text-[#0F2038] focus:outline-none focus:ring-2 focus:ring-[#E89A97]"
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          Mark as {st.charAt(0).toUpperCase() + st.slice(1)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Customer Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600 bg-slate-50/80 border border-slate-100 rounded-xl p-3">
                  <div className="space-y-1">
                    <p className="font-bold text-[#0F2038]">{displayName}</p>
                    {displayPhone && (
                      <p className="inline-flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-[#E89A97]" />
                        {displayPhone}
                      </p>
                    )}
                  </div>
                  {addressLine && (
                    <p className="inline-flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#E89A97] shrink-0 mt-0.5" />
                      <span>{addressLine}</span>
                    </p>
                  )}
                </div>

                {/* Order Items */}
                {orderItems.length > 0 && (
                  <div className="space-y-2">
                    {orderItems.map((item: CartItem, idx: number) => {
                      const imgId = item.imageFileId || item.imageId;
                      return (
                        <div
                          key={`${order.id}-${idx}`}
                          className="flex items-center justify-between gap-3 bg-white/90 border border-slate-100 rounded-xl p-2.5"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {imgId ? (
                              <img
                                src={`/api/media/${imgId}`}
                                alt={item.title}
                                className="w-11 h-11 rounded-lg object-cover shrink-0 bg-slate-100"
                              />
                            ) : (
                              <div className="w-11 h-11 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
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

                {/* Order Footer */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs sm:text-sm">
                  <div className="space-y-0.5">
                    <span className="text-slate-500 font-medium block">
                      Payment:{' '}
                      <strong className="text-[#0F2038]">
                        {order.payment_method || 'COD / UPI'}
                      </strong>
                    </span>
                    {order.upi_ref_id && (
                      <span className="text-[11px] text-slate-500 block">
                        UPI Ref: <strong className="text-[#0F2038]">{order.upi_ref_id}</strong>
                      </span>
                    )}
                  </div>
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