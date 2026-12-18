'use client';

import { usePathname } from 'next/navigation';
import { Suspense } from 'react';

const BG_MAP: { match: (path: string) => boolean; url: string; overlay: string }[] = [
  {
    match: (p) => p === '/',
    url: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=1920&q=80',
    overlay: 'from-orange-50/55 via-white/50 to-indigo-50/55',
  },
  {
    match: (p) => p.startsWith('/product/'),
    url: 'https://images.unsplash.com/photo-1557682250-33bd709cbe85?auto=format&fit=crop&w=1920&q=80',
    overlay: 'from-rose-50/55 via-white/50 to-violet-50/55',
  },
  {
    match: (p) => p.startsWith('/checkout'),
    url: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1920&q=80',
    overlay: 'from-emerald-50/60 via-white/55 to-sky-50/55',
  },
  {
    match: (p) => p.startsWith('/orders'),
    url: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1920&q=80',
    overlay: 'from-sky-50/60 via-white/55 to-indigo-50/55',
  },
  {
    match: (p) => p.startsWith('/login'),
    url: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=1920&q=80',
    overlay: 'from-purple-50/45 via-white/40 to-pink-50/45',
  },
  {
    match: (p) => p.startsWith('/admin/products/new'),
    url: 'https://images.unsplash.com/photo-1499951360447-b19be8fe80f5?auto=format&fit=crop&w=1920&q=80',
    overlay: 'from-violet-50/65 via-white/60 to-indigo-50/60',
  },
  {
    match: (p) => p.startsWith('/admin'),
    url: 'https://images.unsplash.com/photo-1557683316-973673baf926?auto=format&fit=crop&w=1920&q=80',
    overlay: 'from-indigo-50/60 via-white/55 to-sky-50/55',
  },
];

const DEFAULT_BG = {
  url: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=1920&q=80',
  overlay: 'from-orange-50/55 via-white/50 to-indigo-50/55',
};

function BackgroundInner() {
  const pathname = usePathname();
  const active = BG_MAP.find((item) => item.match(pathname)) || DEFAULT_BG;

  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none transform-gpu"
      aria-hidden="true"
    >
      <img
        src={active.url}
        alt=""
        className="w-full h-full object-cover object-center"
      />
      <div className={`absolute inset-0 bg-gradient-to-br ${active.overlay}`} />
    </div>
  );
}

export default function PageBackground() {
  return (
    <Suspense fallback={null}>
      <BackgroundInner />
    </Suspense>
  );
}