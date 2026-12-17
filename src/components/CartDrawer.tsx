'use client';

import Link from 'next/link';
import { X, Trash2 } from 'lucide-react';
import { useCart } from '@/context/CartContext';

export default function CartDrawer() {
  const { items, isOpen, setIsOpen, updateQty, removeItem, totalAmount } = useCart();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
      <div className="w-full max-w-md bg-white h-full flex flex-col shadow-xl">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold">Your Cart</h2>
          <button onClick={() => setIsOpen(false)} className="p-1 hover:bg-gray-100 rounded">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {items.length === 0 ? (
            <p className="text-center text-gray-500 mt-10">Your cart is empty.</p>
          ) : (
            items.map((item) => (
              <div
                key={`${item.productId}-${item.size}`}
                className="flex gap-3 border rounded-lg p-3"
              >
                {item.imageFileId && (
                  <img
                    src={`/api/media/${item.imageFileId}`}
                    alt={item.title}
                    className="w-16 h-16 object-cover rounded bg-gray-100"
                  />
                )}
                <div className="flex-1">
                  <h3 className="text-sm font-medium line-clamp-1">{item.title}</h3>
                  <p className="text-xs text-gray-500">Size: {item.size}</p>
                  <p className="text-sm font-semibold mt-1">₹{item.price * item.qty}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <button
                      onClick={() => updateQty(item.productId, item.size, item.qty - 1)}
                      className="px-2 py-0.5 border rounded text-xs"
                    >
                      -
                    </button>
                    <span className="text-xs">{item.qty}</span>
                    <button
                      onClick={() => updateQty(item.productId, item.size, item.qty + 1)}
                      className="px-2 py-0.5 border rounded text-xs"
                    >
                      +
                    </button>
                    <button
                      onClick={() => removeItem(item.productId, item.size)}
                      className="ml-auto text-red-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-4 border-t space-y-3">
            <div className="flex justify-between font-semibold text-base">
              <span>Total</span>
              <span>₹{totalAmount}</span>
            </div>
            <Link
              href="/checkout"
              onClick={() => setIsOpen(false)}
              className="block w-full text-center bg-gray-900 text-white py-3 rounded-lg font-medium hover:bg-gray-800"
            >
              Proceed to Checkout
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}