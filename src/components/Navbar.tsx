'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ShoppingBag, ShieldCheck, Package, LogOut, LogIn } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useCart } from '@/context/CartContext';

export default function Navbar() {
  const { items, setIsOpen } = useCart();
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const totalQty = items.reduce((sum, i) => sum + i.qty, 0);

  useEffect(() => {
    const supabase = createClient();

    async function loadUser() {
      const { data } = await supabase.auth.getUser();
      setUser(data.user);
      if (data.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', data.user.id)
          .single();
        setIsAdmin(profile?.role === 'admin');
      } else {
        setIsAdmin(false);
      }
    }

    loadUser();
    const { data: listener } = supabase.auth.onAuthStateChange(() => {
      loadUser();
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = '/';
  };

  return (
    <header className="sticky top-2 sm:top-3 z-40 px-2.5 sm:px-4 mb-4 sm:mb-6">
      <div className="max-w-6xl mx-auto glass-surface border border-white/80 shadow-lg shadow-indigo-100/60 rounded-2xl px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2">
        {/* Brand Logo with Continuous Slow Animated Name */}
        <Link href="/" className="flex items-center gap-2 shrink-0 group">
          <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 text-white flex items-center justify-center shadow-md shadow-pink-200 group-hover:scale-105 transition">
            <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
          </span>
          <span className="font-extrabold text-base sm:text-lg tracking-tight animate-brand-flow truncate max-w-[130px] sm:max-w-none">
            {process.env.NEXT_PUBLIC_STORE_NAME || 'ResellStore'}
          </span>
        </Link>

        {/* Navigation Actions */}
        <nav className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {isAdmin && (
            <Link
              href="/admin"
              className="inline-flex items-center justify-center gap-1.5 min-w-[36px] h-9 sm:h-auto px-2 sm:px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold bg-violet-100 text-violet-700 hover:bg-violet-200 transition"
              title="Admin"
            >
              <ShieldCheck className="w-4 h-4" />
              <span className="hidden sm:inline">Admin</span>
            </Link>
          )}

          {user ? (
            <>
              <Link
                href="/orders"
                className="inline-flex items-center justify-center gap-1.5 min-w-[36px] h-9 sm:h-auto px-2 sm:px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold bg-sky-100 text-sky-700 hover:bg-sky-200 transition"
                title="Orders"
              >
                <Package className="w-4 h-4" />
                <span className="hidden sm:inline">Orders</span>
              </Link>
              <button
                onClick={handleLogout}
                className="inline-flex items-center justify-center gap-1.5 min-w-[36px] h-9 sm:h-auto px-2 sm:px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold bg-rose-50 text-rose-600 hover:bg-rose-100 transition"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center justify-center gap-1.5 h-9 sm:h-auto px-3 sm:px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition"
            >
              <LogIn className="w-4 h-4" />
              <span>Login</span>
            </Link>
          )}

          {/* Cart Button */}
          <button
            onClick={() => setIsOpen(true)}
            className="relative inline-flex items-center justify-center gap-1.5 h-9 sm:h-10 px-3 sm:px-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xs sm:text-sm font-semibold shadow-md shadow-indigo-200 hover:from-indigo-700 hover:to-violet-700 transition"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>{totalQty}</span>
          </button>
        </nav>
      </div>
    </header>
  );
}