'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShoppingBag, Package, Shield, LogIn, LogOut, Heart } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useCart } from '@/context/CartContext';
import WishlistDrawer from '@/components/WishlistDrawer';

const WISHLIST_KEY = 'shefinds_wishlist';

export default function Navbar() {
  const router = useRouter();
  const { items, setIsOpen } = useCart();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [wishlistOpen, setWishlistOpen] = useState(false);

  const totalItems = items.reduce((sum, item) => sum + item.qty, 0);

  useEffect(() => {
    const syncWishlistCount = () => {
      try {
        const saved: string[] = JSON.parse(localStorage.getItem(WISHLIST_KEY) || '[]');
        setWishlistCount(Array.isArray(saved) ? saved.length : 0);
      } catch {
        setWishlistCount(0);
      }
    };

    syncWishlistCount();
    window.addEventListener('shefinds_wishlist_updated', syncWishlistCount);
    window.addEventListener('storage', syncWishlistCount);
    return () => {
      window.removeEventListener('shefinds_wishlist_updated', syncWishlistCount);
      window.removeEventListener('storage', syncWishlistCount);
    };
  }, []);

  useEffect(() => {
    const supabase = createClient();

    const loadUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setUserEmail(user?.email ?? null);
      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .single();
        setIsAdmin(profile?.role === 'admin');
      } else {
        setIsAdmin(false);
      }
    };

    loadUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      loadUser();
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    setUserEmail(null);
    setIsAdmin(false);
    router.push('/');
    router.refresh();
  };

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-[0_2px_16px_rgba(15,32,56,0.04)]">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-16 sm:h-[72px] flex items-center justify-between gap-3">
          {/* Balanced Logo + Playfair Wordmark */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0 press-scale">
            <img
              src="/logo.png"
              alt={process.env.NEXT_PUBLIC_STORE_NAME || 'SheFinds'}
              className="h-9 sm:h-10 w-auto object-contain"
            />
            <span className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#0F2038]">
              She<span className="text-[#E89A97]">Finds</span>
            </span>
          </Link>

          {/* Right Action Pills */}
          <nav className="flex items-center gap-1.5 sm:gap-2">
            {isAdmin && (
              <Link
                href="/admin"
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-slate-100 hover:bg-slate-200/70 text-[#0F2038] text-xs font-bold transition press-scale"
              >
                <Shield className="w-3.5 h-3.5 text-[#0F2038]" />
                <span>Admin</span>
              </Link>
            )}

            <Link
              href="/orders"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-slate-100 hover:bg-slate-200/70 text-[#0F2038] text-xs font-bold transition press-scale"
            >
              <Package className="w-3.5 h-3.5 text-[#0F2038]" />
              <span>Orders</span>
            </Link>

            {userEmail ? (
              <button
                type="button"
                onClick={handleLogout}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold transition press-scale"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            ) : (
              <Link
                href="/login"
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-slate-100 hover:bg-slate-200/70 text-[#0F2038] text-xs font-bold transition press-scale"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Login</span>
              </Link>
            )}

            {/* Saved Wishlist Button */}
            <button
              type="button"
              onClick={() => setWishlistOpen(true)}
              aria-label="Open saved items"
              className="relative inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-rose-50/90 hover:bg-rose-100 text-[#0F2038] text-xs font-bold border border-[#E89A97]/30 transition press-scale"
            >
              <Heart
                className={`w-3.5 h-3.5 ${
                  wishlistCount > 0 ? 'fill-rose-500 text-rose-500' : 'text-[#0F2038]'
                }`}
              />
              <span className="hidden sm:inline">{wishlistCount}</span>
            </button>

            {/* Cart Button */}
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              aria-label="Open bag"
              className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-full bg-[#0F2038] hover:bg-[#1a3152] text-white text-xs font-extrabold shadow-sm transition press-scale"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#E89A97]" />
              <span>{totalItems}</span>
            </button>
          </nav>
        </div>
      </header>

      <WishlistDrawer isOpen={wishlistOpen} onCloseAction={() => setWishlistOpen(false)} />
    </>
  );
}