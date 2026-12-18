'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Package, ShoppingBag, Shield } from 'lucide-react';
import { useCart } from '@/context/CartContext';

export default function BottomNav() {
  const pathname = usePathname();
  const { items, setIsOpen } = useCart();
  const totalItems = items.reduce((sum, item) => sum + item.qty, 0);

  const navItemClass = (active: boolean) =>
    `flex flex-col items-center justify-center gap-0.5 py-2 px-3 rounded-xl text-[10px] font-bold transition ${
      active ? 'text-[#0F2038]' : 'text-slate-400 hover:text-[#0F2038]'
    }`;

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-white/95 backdrop-blur-md border-t border-slate-200/80 shadow-[0_-4px_20px_rgba(15,32,56,0.06)]">
      <div className="grid grid-cols-4 items-center max-w-md mx-auto h-16 px-2">
        <Link href="/" className={navItemClass(pathname === '/')}>
          <Home className={`w-5 h-5 ${pathname === '/' ? 'text-[#E89A97]' : ''}`} />
          <span>Home</span>
        </Link>

        <Link href="/orders" className={navItemClass(pathname.startsWith('/orders'))}>
          <Package
            className={`w-5 h-5 ${pathname.startsWith('/orders') ? 'text-[#E89A97]' : ''}`}
          />
          <span>Orders</span>
        </Link>

        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="relative flex flex-col items-center justify-center gap-0.5 py-2 px-3 rounded-xl text-[10px] font-bold text-slate-400 hover:text-[#0F2038] transition"
        >
          <ShoppingBag className="w-5 h-5" />
          {totalItems > 0 && (
            <span className="absolute top-1.5 right-4 min-w-[16px] h-4 px-1 rounded-full bg-[#E89A97] text-[#0F2038] text-[9px] font-extrabold flex items-center justify-center">
              {totalItems}
            </span>
          )}
          <span>Bag</span>
        </button>

        <Link href="/admin" className={navItemClass(pathname.startsWith('/admin'))}>
          <Shield
            className={`w-5 h-5 ${pathname.startsWith('/admin') ? 'text-[#E89A97]' : ''}`}
          />
          <span>Admin</span>
        </Link>
      </div>
    </nav>
  );
}