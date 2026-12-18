'use client';

import { useEffect, useState, useRef, Suspense } from 'react';
import { usePathname } from 'next/navigation';

function CleanLogoTransitionInner() {
  const pathname = usePathname();
  const isFirstLoad = useRef(true);
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);
  const [mode, setMode] = useState<'slow' | 'fast'>('slow');

  useEffect(() => {
    const currentMode = isFirstLoad.current ? 'slow' : 'fast';
    isFirstLoad.current = false;

    setMode(currentMode);
    setVisible(true);
    setFading(false);

    const holdDuration = currentMode === 'slow' ? 1200 : 320;
    const fadeDuration = currentMode === 'slow' ? 450 : 180;

    const fadeTimer = setTimeout(() => {
      setFading(true);
    }, holdDuration);

    const hideTimer = setTimeout(() => {
      setVisible(false);
    }, holdDuration + fadeDuration);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, [pathname]);

  if (!visible) return null;

  const isSlow = mode === 'slow';

  return (
    <div
      className="fixed inset-x-0 top-0 h-[100dvh] z-[9999] bg-white flex flex-col items-center justify-center select-none"
      style={{
        opacity: fading ? 0 : 1,
        transition: `opacity ${isSlow ? '450ms' : '180ms'} ease-out`,
        pointerEvents: fading ? 'none' : 'all',
      }}
    >
      <div className="flex flex-col items-center gap-4 px-6">
        <img
          src="/logo.png"
          alt={process.env.NEXT_PUBLIC_STORE_NAME || 'SheFinds'}
          className={`object-contain ${
            isSlow ? 'w-56 h-56 sm:w-72 sm:h-72' : 'w-40 h-40 sm:w-52 sm:h-52'
          }`}
        />

        <div
          className={`bg-slate-200 rounded-full overflow-hidden ${
            isSlow ? 'w-48 sm:w-60 h-1.5' : 'w-32 sm:w-40 h-1'
          }`}
        >
          <div className="h-full w-full bg-gradient-to-r from-[#0F2038] to-[#E89A97] animate-pulse" />
        </div>
      </div>
    </div>
  );
}

export default function PageTransitionLoader() {
  return (
    <Suspense fallback={null}>
      <CleanLogoTransitionInner />
    </Suspense>
  );
}