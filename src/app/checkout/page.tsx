'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { useCart } from '@/context/CartContext';

export default function CheckoutPage() {
  const supabase = createClient();
  const router = useRouter();
  const { items, totalAmount, clearCart } = useCart();

  const [user, setUser] = useState<any>(null);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');

  // Only allow payment options that are true on ALL items in the cart
  const canUPI = items.length > 0 && items.every((i) => i.payment_options?.upi);
  const canCOD = items.length > 0 && items.every((i) => i.payment_options?.cod);
  const canOnline = items.length > 0 && items.every((i) => i.payment_options?.online);

  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'COD' | 'Online'>('COD');
  const [upiRefId, setUpiRefId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
  }, [supabase]);

  useEffect(() => {
    if (canUPI) setPaymentMethod('UPI');
    else if (canCOD) setPaymentMethod('COD');
    else if (canOnline) setPaymentMethod('Online');
  }, [canUPI, canCOD, canOnline]);

  if (items.length === 0) {
    return (
      <div className="max-w-lg mx-auto bg-white border border-gray-200 rounded-2xl p-8 text-center mt-8 space-y-4">
        <p className="text-gray-600">Your cart is empty.</p>
        <Link
          href="/"
          className="inline-block bg-gray-900 text-white px-5 py-2.5 rounded-lg text-sm font-medium"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!user) {
      router.push('/login?next=/checkout');
      return;
    }

    if (paymentMethod === 'UPI' && upiRefId.trim().length < 6) {
      setError('Please enter your valid UPI Transaction / UTR Reference ID.');
      return;
    }

    setLoading(true);
    const { error: insertError } = await supabase.from('orders').insert({
      user_id: user.id,
      items,
      total_amount: totalAmount,
      payment_method: paymentMethod,
      upi_ref_id: paymentMethod === 'UPI' ? upiRefId.trim() : null,
      shipping_address: { fullName, phone, address, city, pincode },
      status: 'pending',
    });

    if (insertError) {
      setError(insertError.message);
      setLoading(false);
      return;
    }

    clearCart();
    router.push('/orders');
  };

  const upiId = process.env.NEXT_PUBLIC_UPI_ID || 'yourname@upi';

  return (
    <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
      <form
        onSubmit={handlePlaceOrder}
        className="md:col-span-2 bg-white border border-gray-200 rounded-2xl p-6 space-y-6"
      >
        <h1 className="text-xl font-bold text-gray-900">Checkout</h1>

        {!user && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-800">
            Please{' '}
            <Link href="/login?next=/checkout" className="font-semibold underline">
              sign in
            </Link>{' '}
            before placing your order.
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-gray-900">Shipping Address</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              required
              placeholder="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
            />
            <input
              required
              placeholder="Mobile Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
            />
          </div>
          <textarea
            required
            rows={2}
            placeholder="House no., Street, Area, Landmark"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              required
              placeholder="City"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
            />
            <input
              required
              placeholder="PIN Code"
              value={pincode}
              onChange={(e) => setPincode(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
            />
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-gray-900">Payment Method</h2>
          <div className="flex flex-wrap gap-3">
            {canUPI && (
              <button
                type="button"
                onClick={() => setPaymentMethod('UPI')}
                className={`px-4 py-2 rounded-lg text-sm font-medium border ${
                  paymentMethod === 'UPI'
                    ? 'bg-gray-900 text-white border-gray-900'
                    : 'bg-white text-gray-800 border-gray-300'
                }`}
              >
                UPI Payment
              </button>
            )}
            {canCOD && (
              <button
                type="button"
                onClick={() => setPaymentMethod('COD')}
                className={`px-4 py-2 rounded-lg text-sm font-medium border ${
                  paymentMethod === 'COD'
                    ? 'bg-gray-900 text-white border-gray-900'
                    : 'bg-white text-gray-800 border-gray-300'
                }`}
              >
                Cash on Delivery (COD)
              </button>
            )}
            {canOnline && (
              <button
                type="button"
                onClick={() => setPaymentMethod('Online')}
                className={`px-4 py-2 rounded-lg text-sm font-medium border ${
                  paymentMethod === 'Online'
                    ? 'bg-gray-900 text-white border-gray-900'
                    : 'bg-white text-gray-800 border-gray-300'
                }`}
              >
                Online Transfer
              </button>
            )}
          </div>

          {paymentMethod === 'UPI' && (
            <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 space-y-2 text-sm">
              <p className="text-indigo-900 font-medium">
                Pay <span className="font-bold">₹{totalAmount}</span> to UPI ID:
              </p>
              <p className="font-mono font-bold text-indigo-800 bg-white border border-indigo-200 px-3 py-2 rounded-lg select-all">
                {upiId}
              </p>
              <input
                required
                placeholder="Enter 12-digit UPI UTR / Transaction ID"
                value={upiRefId}
                onChange={(e) => setUpiRefId(e.target.value)}
                className="w-full border border-indigo-300 rounded-lg px-3 py-2 text-sm bg-white mt-2"
              />
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gray-900 text-white py-3 rounded-xl font-semibold hover:bg-gray-800 disabled:opacity-50"
        >
          {loading ? 'Placing Order...' : `Place Order — ₹${totalAmount}`}
        </button>
      </form>

      {/* Order Summary */}
      <div className="bg-white border border-gray-200 rounded-2xl p-5 h-fit space-y-4">
        <h2 className="text-sm font-semibold text-gray-900">Order Summary</h2>
        <div className="space-y-3 text-sm">
          {items.map((item) => (
            <div key={`${item.productId}-${item.size}`} className="flex justify-between gap-2">
              <span className="text-gray-600 line-clamp-1">
                {item.title} ({item.size}) × {item.qty}
              </span>
              <span className="font-medium shrink-0">₹{item.price * item.qty}</span>
            </div>
          ))}
        </div>
        <div className="border-t pt-3 flex justify-between font-bold text-base">
          <span>Total</span>
          <span>₹{totalAmount}</span>
        </div>
      </div>
    </div>
  );
}