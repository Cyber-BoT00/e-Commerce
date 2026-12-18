'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ShoppingBag,
  ShieldCheck,
  Package,
  LogOut,
  LogIn,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useCart } from '@/context/CartContext';

function NavbarInner() {
  const pathname = usePathname();
  const router = useRouter();
  const { items, setIsOpen } = useCart();
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const totalQty = items.reduce((sum, i) => sum + i.qty, 0);
  const showBack = pathname !== '/';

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
    <header className="fixed top-0 inset-x-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-sm">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-3">
        {/* Left: One-Step Back Button (when not on Home) + Bigger Logo */}
        <div className="flex items-center gap-2 shrink-0">
          {showBack && (
            <button
              type="button"
              onClick={() => router.back()}
              aria-label="Go back"
              title="Back"
              className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-100 text-[#0F2038] hover:bg-[#E89A97]/25 transition"
            >
              <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          )}
          <Link href="/" className="shrink-0 flex items-center" aria-label="SheFinds Home">
            <img
              src="/logo.png"
              alt={process.env.NEXT_PUBLIC_STORE_NAME || 'SheFinds'}
              className="h-14 sm:h-16 w-auto object-contain"
            />
          </Link>
        </div>

        {/* Right: Clean Navigation Actions */}
        <nav className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {isAdmin && (
            <Link
              href="/admin"
              className="inline-flex items-center justify-center gap-1.5 min-w-[36px] h-9 sm:h-10 px-2.5 sm:px-3.5 rounded-xl text-xs sm:text-sm font-semibold bg-[#E89A97]/20 text-[#0F2038] hover:bg-[#E89A97]/35 transition"
              title="Admin"
            >
              <ShieldCheck className="w-4 h-4 text-[#0F2038]" />
              <span className="hidden sm:inline">Admin</span>
            </Link>
          )}

          {user ? (
            <>
              <Link
                href="/orders"
                className="inline-flex items-center justify-center gap-1.5 min-w-[36px] h-9 sm:h-10 px-2.5 sm:px-3.5 rounded-xl text-xs sm:text-sm font-semibold bg-slate-100 text-[#0F2038] hover:bg-slate-200 transition"
                title="Orders"
              >
                <Package className="w-4 h-4" />
                <span className="hidden sm:inline">Orders</span>
              </Link>
              <button
                onClick={handleLogout}
                className="inline-flex items-center justify-center gap-1.5 min-w-[36px] h-9 sm:h-10 px-2.5 sm:px-3.5 rounded-xl text-xs sm:text-sm font-semibold bg-rose-50 text-rose-600 hover:bg-rose-100 transition"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center justify-center gap-1.5 h-9 sm:h-10 px-3.5 sm:px-4 rounded-xl text-xs sm:text-sm font-semibold bg-slate-100 text-[#0F2038] hover:bg-slate-200 transition"
            >
              <LogIn className="w-4 h-4" />
              <span>Login</span>
            </Link>
          )}

          <button
            onClick={() => setIsOpen(true)}
            className="inline-flex items-center justify-center gap-1.5 h-9 sm:h-10 px-3.5 sm:px-4 rounded-xl bg-[#0F2038] text-white text-xs sm:text-sm font-semibold hover:bg-[#1a3152] transition"
          >
            <ShoppingBag className="w-4 h-4 text-[#E89A97]" />
            <span>{totalQty}</span>
          </button>
        </nav>
      </div>
    </header>
  );
}

export default function Navbar() {
  return (
    <Suspense fallback={null}>
      <NavbarInner />
    </Suspense>
  );
}