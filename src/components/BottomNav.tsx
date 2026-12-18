'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { Home, Package, ShoppingBag, ShieldCheck, LogIn } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useCart } from '@/context/CartContext';

function BottomNavInner() {
  const pathname = usePathname();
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

  const isActive = (path: string) =>
    path === '/' ? pathname === '/' : pathname.startsWith(path);

  return (
    <nav
      aria-label="Bottom Navigation"
      className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80 shadow-[0_-4px_20px_rgba(15,32,56,0.06)]"
    >
      <div className="max-w-lg mx-auto h-16 px-2 grid grid-cols-4 items-center">
        {/* Home */}
        <Link
          href="/"
          className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl transition ${
            isActive('/') ? 'text-[#0F2038]' : 'text-slate-400 hover:text-[#0F2038]'
          }`}
        >
          <Home className={`w-5 h-5 ${isActive('/') ? 'text-[#E89A97]' : ''}`} />
          <span className="text-[10px] font-bold">Home</span>
        </Link>

        {/* Orders */}
        <Link
          href="/orders"
          className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl transition ${
            isActive('/orders') ? 'text-[#0F2038]' : 'text-slate-400 hover:text-[#0F2038]'
          }`}
        >
          <Package className={`w-5 h-5 ${isActive('/orders') ? 'text-[#E89A97]' : ''}`} />
          <span className="text-[10px] font-bold">Orders</span>
        </Link>

        {/* Cart Drawer Trigger */}
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="relative flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl text-slate-400 hover:text-[#0F2038] transition"
        >
          <div className="relative">
            <ShoppingBag className="w-5 h-5" />
            {totalQty > 0 && (
              <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#0F2038] text-[#E89A97] text-[9px] font-extrabold flex items-center justify-center">
                {totalQty}
              </span>
            )}
          </div>
          <span className="text-[10px] font-bold">Cart</span>
        </button>

        {/* Admin (if admin) or Account / Login */}
        {isAdmin ? (
          <Link
            href="/admin"
            className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl transition ${
              isActive('/admin') ? 'text-[#0F2038]' : 'text-slate-400 hover:text-[#0F2038]'
            }`}
          >
            <ShieldCheck className={`w-5 h-5 ${isActive('/admin') ? 'text-[#E89A97]' : ''}`} />
            <span className="text-[10px] font-bold">Admin</span>
          </Link>
        ) : (
          <Link
            href={user ? '/orders' : '/login'}
            className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl transition ${
              isActive('/login') ? 'text-[#0F2038]' : 'text-slate-400 hover:text-[#0F2038]'
            }`}
          >
            <LogIn className={`w-5 h-5 ${isActive('/login') ? 'text-[#E89A97]' : ''}`} />
            <span className="text-[10px] font-bold">{user ? 'Account' : 'Login'}</span>
          </Link>
        )}
      </div>
    </nav>
  );
}

export default function BottomNav() {
  return (
    <Suspense fallback={null}>
      <BottomNavInner />
    </Suspense>
  );
}