'use client';

import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

export default function ScrollToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Scroll to top"
      className="fixed bottom-20 right-4 z-40 w-10 h-10 rounded-full bg-[#0F2038] text-white border border-white/20 shadow-lg flex items-center justify-center hover:bg-[#1a3152] transition press-scale"
    >
      <ArrowUp className="w-4 h-4 text-[#E89A97]" />
    </button>
  );
}