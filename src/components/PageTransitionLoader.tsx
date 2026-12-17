'use client';

import { useEffect, useState, useRef, Suspense } from 'react';
import { usePathname } from 'next/navigation';
import { ShoppingBag } from 'lucide-react';

const STORE_NAME = process.env.NEXT_PUBLIC_STORE_NAME || 'ResellStore';

function TypewriterTransitionInner() {
  const pathname = usePathname();
  const isFirstLoad = useRef(true);
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);
  const [displayedText, setDisplayedText] = useState('');
  const [mode, setMode] = useState<'slow' | 'fast'>('slow');

  useEffect(() => {
    const currentMode = isFirstLoad.current ? 'slow' : 'fast';
    isFirstLoad.current = false;

    setMode(currentMode);
    setVisible(true);
    setFading(false);
    setDisplayedText('');

    const charDelay = currentMode === 'slow' ? 165 : 22;
    const holdAfterTyping = currentMode === 'slow' ? 850 : 100;
    const fadeDuration = currentMode === 'slow' ? 750 : 200;

    let index = 0;
    let holdTimer: ReturnType<typeof setTimeout>;
    let hideTimer: ReturnType<typeof setTimeout>;

    const interval = setInterval(() => {
      index += 1;
      setDisplayedText(STORE_NAME.slice(0, index));

      if (index >= STORE_NAME.length) {
        clearInterval(interval);
        holdTimer = setTimeout(() => {
          setFading(true);
          hideTimer = setTimeout(() => {
            setVisible(false);
          }, fadeDuration);
        }, holdAfterTyping);
      }
    }, charDelay);

    return () => {
      clearInterval(interval);
      clearTimeout(holdTimer);
      clearTimeout(hideTimer);
    };
  }, [pathname]);

  if (!visible) return null;

  const isSlow = mode === 'slow';

  return (
    <div
      className={`fixed inset-x-0 top-0 h-[100dvh] z-[9999] flex flex-col items-center justify-center select-none overflow-hidden ${
        isSlow ? 'bg-[#fdfcff]' : 'bg-white'
      }`}
      style={{
        opacity: fading ? 0 : 1,
        transition: `opacity ${isSlow ? '750ms' : '200ms'} cubic-bezier(0.22, 1, 0.36, 1)`,
        pointerEvents: fading ? 'none' : 'all',
      }}
    >
      {/* Colorful glowing background orbs (first site load only) */}
      {isSlow && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-20 -left-20 w-64 h-64 sm:w-80 sm:h-80 rounded-full bg-indigo-400/35 blur-3xl animate-pulse" />
          <div
            className="absolute top-1/4 -right-20 w-64 h-64 sm:w-80 sm:h-80 rounded-full bg-rose-400/35 blur-3xl animate-pulse"
            style={{ animationDelay: '300ms' }}
          />
          <div
            className="absolute -bottom-20 left-1/4 w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-amber-300/35 blur-3xl animate-pulse"
            style={{ animationDelay: '600ms' }}
          />
          <div
            className="absolute bottom-1/4 left-6 w-52 h-52 sm:w-64 sm:h-64 rounded-full bg-emerald-300/30 blur-3xl animate-pulse"
            style={{ animationDelay: '900ms' }}
          />
        </div>
      )}

      <div className="relative flex flex-col items-center gap-5 sm:gap-6 px-6 max-w-full text-center">
        {/* Glowing Logo Badge */}
        <div className="relative">
          {isSlow && (
            <div className="absolute -inset-2 rounded-3xl bg-gradient-to-r from-indigo-500 via-pink-500 to-amber-400 opacity-60 blur-xl animate-pulse" />
          )}
          <div
            className={`relative rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-rose-500 text-white flex items-center justify-center ${
              isSlow
                ? 'w-14 h-14 sm:w-18 sm:h-18 p-3 sm:p-4 shadow-2xl shadow-purple-300/60'
                : 'w-11 h-11 sm:w-12 sm:h-12 shadow-md shadow-indigo-100'
            }`}
            style={{
              transform: fading ? 'scale(0.92)' : 'scale(1)',
              transition: `transform ${isSlow ? '750ms' : '200ms'} ease`,
            }}
          >
            <ShoppingBag className={isSlow ? 'w-7 h-7 sm:w-9 sm:h-9' : 'w-5 h-5 sm:w-6 sm:h-6'} />
          </div>
        </div>

        {/* Continuous Slow Animated Typewriter Store Name */}
        <div className="flex items-center justify-center min-h-[2.75rem] sm:min-h-[3.5rem] max-w-full">
          <h1
            className={`font-extrabold tracking-tight animate-brand-flow ${
              isSlow ? 'text-3xl sm:text-6xl' : 'text-2xl sm:text-4xl'
            }`}
            style={
              isSlow
                ? { filter: 'drop-shadow(0 0 18px rgba(168, 85, 247, 0.35))' }
                : undefined
            }
          >
            {displayedText}
          </h1>
          <span
            className={`inline-block w-[3px] ml-1.5 rounded-full bg-gradient-to-b from-indigo-500 to-rose-500 animate-pulse ${
              isSlow ? 'h-8 sm:h-14 shadow-[0_0_12px_rgba(244,63,94,0.65)]' : 'h-6 sm:h-9'
            }`}
            aria-hidden="true"
          />
        </div>

        {/* Progress Bar */}
        <div
          className={`bg-slate-200/70 rounded-full overflow-hidden ${
            isSlow ? 'w-40 sm:w-52 h-1.5' : 'w-28 sm:w-36 h-1'
          }`}
        >
          <div
            className="h-full bg-gradient-to-r from-indigo-500 via-rose-500 to-amber-400 rounded-full transition-all duration-150 ease-out"
            style={{
              width: `${(displayedText.length / STORE_NAME.length) * 100}%`,
              boxShadow: isSlow ? '0 0 12px rgba(168, 85, 247, 0.6)' : undefined,
            }}
          />
        </div>
      </div>
    </div>
  );
}

export default function PageTransitionLoader() {
  return (
    <Suspense fallback={null}>
      <TypewriterTransitionInner />
    </Suspense>
  );
}