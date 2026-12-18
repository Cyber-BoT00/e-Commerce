'use client';

import { useEffect, useState, useRef, Suspense } from 'react';
import { usePathname } from 'next/navigation';

const WELCOME_LETTERS = ['W', 'E', 'L', 'C', 'O', 'M', 'E'];

const FLOATING_DOTS = [
  { top: '14%', left: '12%', size: 8, color: '#E89A97', delay: '0s', duration: '4.2s' },
  { top: '20%', right: '14%', size: 6, color: '#0F2038', delay: '0.6s', duration: '3.8s' },
  { top: '76%', left: '16%', size: 6, color: '#0F2038', delay: '1.1s', duration: '4.5s' },
  { top: '72%', right: '12%', size: 9, color: '#E89A97', delay: '0.3s', duration: '4.0s' },
  { top: '42%', left: '8%', size: 5, color: '#E89A97', delay: '1.5s', duration: '3.6s' },
  { top: '38%', right: '9%', size: 5, color: '#0F2038', delay: '0.9s', duration: '4.3s' },
];

function SheFindsLogoLoaderInner() {
  const pathname = usePathname();
  const isFirstLoad = useRef(true);
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);
  const [mode, setMode] = useState<'startup' | 'nav'>('startup');
  const [typedText, setTypedText] = useState('');

  const tagline = 'CURATED FINDS · EVERYDAY STYLE';

  useEffect(() => {
    const currentMode = isFirstLoad.current ? 'startup' : 'nav';
    isFirstLoad.current = false;

    setMode(currentMode);
    setVisible(true);
    setFading(false);

    let typeInterval: ReturnType<typeof setInterval> | undefined;
    if (currentMode === 'startup') {
      setTypedText('');
      let idx = 0;
      const startDelay = setTimeout(() => {
        typeInterval = setInterval(() => {
          idx += 1;
          setTypedText(tagline.slice(0, idx));
          if (idx >= tagline.length && typeInterval) {
            clearInterval(typeInterval);
          }
        }, 70);
      }, 700);

      // 5-second first-load hold + 0.68s smooth exit fade
      const holdDuration = 5000;
      const fadeDuration = 680;

      const fadeTimer = setTimeout(() => setFading(true), holdDuration);
      const hideTimer = setTimeout(() => setVisible(false), holdDuration + fadeDuration);

      return () => {
        clearTimeout(startDelay);
        if (typeInterval) clearInterval(typeInterval);
        clearTimeout(fadeTimer);
        clearTimeout(hideTimer);
      };
    }

    // Fast page-to-page navigation (unchanged)
    const holdDuration = 320;
    const fadeDuration = 180;

    const fadeTimer = setTimeout(() => setFading(true), holdDuration);
    const hideTimer = setTimeout(() => setVisible(false), holdDuration + fadeDuration);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, [pathname]);

  if (!visible) return null;

  const isStartup = mode === 'startup';

  return (
    <>
      <style>{`
        @keyframes sfRingSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes sfRingSpinReverse {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }
        @keyframes sfLogoReveal {
          0% {
            opacity: 0;
            transform: scale(0.72) translateY(14px);
          }
          55% {
            opacity: 1;
            transform: scale(1.05) translateY(0);
          }
          100% {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        @keyframes sfWelcomeLetter {
          0% {
            opacity: 0;
            transform: translateY(16px) scale(0.92);
          }
          65% {
            opacity: 1;
            transform: translateY(-2px) scale(1.02);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        @keyframes sfLineExpand {
          0% { width: 0px; opacity: 0; }
          100% { width: 42px; opacity: 1; }
        }
        @keyframes sfSheenSweep {
          0% { transform: translateX(-140%) skewX(-20deg); opacity: 0; }
          25% { opacity: 0.78; }
          100% { transform: translateX(190%) skewX(-20deg); opacity: 0; }
        }
        @keyframes sfProgressFill {
          0% { width: 0%; }
          100% { width: 100%; }
        }
        @keyframes sfDotPulse {
          0%, 100% { transform: scale(1); opacity: 0.7; }
          50% { transform: scale(1.35); opacity: 1; }
        }
        @keyframes sfFloat {
          0%, 100% { transform: translateY(0px); opacity: 0.35; }
          50% { transform: translateY(-12px); opacity: 0.75; }
        }
        @keyframes sfFadeUp {
          0% { opacity: 0; transform: translateY(10px); }
          100% { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <div
        className="fixed inset-x-0 top-0 h-[100dvh] z-[9999] bg-white flex flex-col items-center justify-center select-none overflow-hidden"
        style={{
          opacity: fading ? 0 : 1,
          transform: fading && isStartup ? 'scale(1.03)' : 'scale(1)',
          transition: `opacity ${isStartup ? '680ms' : '180ms'} cubic-bezier(0.22, 1, 0.36, 1), transform ${
            isStartup ? '680ms' : '180ms'
          } cubic-bezier(0.22, 1, 0.36, 1)`,
          pointerEvents: fading ? 'none' : 'all',
        }}
      >
        {/* Minimal Corner Framing Brackets (Startup Only) */}
        {isStartup && (
          <>
            <div className="absolute top-6 left-6 w-9 h-9 border-t-2 border-l-2 border-[#E89A97]/60 rounded-tl-xl" />
            <div className="absolute top-6 right-6 w-9 h-9 border-t-2 border-r-2 border-[#0F2038]/20 rounded-tr-xl" />
            <div className="absolute bottom-6 left-6 w-9 h-9 border-b-2 border-l-2 border-[#0F2038]/20 rounded-bl-xl" />
            <div className="absolute bottom-6 right-6 w-9 h-9 border-b-2 border-r-2 border-[#E89A97]/60 rounded-br-xl" />

            {/* Subtle Floating Geometric Accent Dots */}
            {FLOATING_DOTS.map((dot, i) => (
              <span
                key={i}
                className="absolute rounded-full pointer-events-none"
                style={{
                  top: dot.top,
                  left: dot.left,
                  right: dot.right,
                  width: `${dot.size}px`,
                  height: `${dot.size}px`,
                  backgroundColor: dot.color,
                  animation: `sfFloat ${dot.duration} ease-in-out ${dot.delay} infinite`,
                }}
              />
            ))}
          </>
        )}

        <div className="flex flex-col items-center gap-5 sm:gap-6 px-6 z-10">
          {/* Staggered "WELCOME" Header (Startup Only) */}
          {isStartup && (
            <div className="flex flex-col items-center gap-2">
              <div className="flex items-center gap-3">
                <span
                  className="h-[1.5px] bg-[#E89A97] rounded-full"
                  style={{ animation: 'sfLineExpand 0.7s ease-out 0.15s forwards', width: 0 }}
                />
                <div className="flex items-center gap-1.5 sm:gap-2" aria-label="Welcome">
                  {WELCOME_LETTERS.map((letter, idx) => (
                    <span
                      key={idx}
                      className="text-lg sm:text-2xl font-extrabold tracking-[0.18em] text-[#0F2038]"
                      style={{
                        opacity: 0,
                        animation: `sfWelcomeLetter 0.55s cubic-bezier(0.22, 1, 0.36, 1) ${
                          idx * 0.065
                        }s forwards`,
                      }}
                    >
                      {letter}
                    </span>
                  ))}
                </div>
                <span
                  className="h-[1.5px] bg-[#E89A97] rounded-full"
                  style={{ animation: 'sfLineExpand 0.7s ease-out 0.15s forwards', width: 0 }}
                />
              </div>
              <p
                className="text-[10px] sm:text-xs font-semibold tracking-[0.28em] text-slate-400 uppercase"
                style={{
                  opacity: 0,
                  animation: 'sfFadeUp 0.6s ease-out 0.48s forwards',
                }}
              >
                TO
              </p>
            </div>
          )}

          {/* Triple Ring Frame + Transparent Logo */}
          <div
            className={`relative flex items-center justify-center ${
              isStartup ? 'w-56 h-56 sm:w-64 sm:h-64' : 'w-36 h-36 sm:w-44 sm:h-44'
            }`}
          >
            {/* Outer Navy Arc Ring */}
            <svg
              viewBox="0 0 200 200"
              className="absolute inset-0 w-full h-full"
              style={{
                animation: `sfRingSpin ${isStartup ? '3.6s' : '1.4s'} linear infinite`,
              }}
            >
              <circle
                cx="100"
                cy="100"
                r="95"
                fill="none"
                stroke="#0F2038"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray="185 415"
                opacity="0.88"
              />
            </svg>

            {/* Middle Blush Pink Counter-Rotating Ring */}
            <svg
              viewBox="0 0 200 200"
              className="absolute inset-2.5 sm:inset-3 w-[calc(100%-20px)] sm:w-[calc(100%-24px)] h-[calc(100%-20px)] sm:h-[calc(100%-24px)]"
              style={{
                animation: `sfRingSpinReverse ${isStartup ? '2.8s' : '1.1s'} linear infinite`,
              }}
            >
              <circle
                cx="100"
                cy="100"
                r="92"
                fill="none"
                stroke="#E89A97"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray="145 435"
              />
            </svg>

            {/* Subtle Inner Dashed Ring (Startup Only) */}
            {isStartup && (
              <svg
                viewBox="0 0 200 200"
                className="absolute inset-5 sm:inset-6 w-[calc(100%-40px)] sm:w-[calc(100%-48px)] h-[calc(100%-40px)] sm:h-[calc(100%-48px)]"
                style={{
                  animation: 'sfRingSpin 14s linear infinite',
                }}
              >
                <circle
                  cx="100"
                  cy="100"
                  r="90"
                  fill="none"
                  stroke="#0F2038"
                  strokeWidth="1"
                  strokeDasharray="4 10"
                  opacity="0.22"
                />
              </svg>
            )}

            {/* Crisp Transparent Logo with Spring Reveal & Light Sheen */}
            <div
              className="relative w-[74%] h-[74%] flex items-center justify-center overflow-hidden rounded-full"
              style={{
                animation: isStartup
                  ? 'sfLogoReveal 1.05s cubic-bezier(0.22, 1, 0.36, 1) 0.2s forwards'
                  : 'none',
                opacity: isStartup ? 0 : 1,
              }}
            >
              <img
                src="/logo.png"
                alt={process.env.NEXT_PUBLIC_STORE_NAME || 'SheFinds'}
                className="w-full h-full object-contain drop-shadow-[0_8px_22px_rgba(15,32,56,0.10)]"
              />

              {/* Diagonal Sheen Sweep */}
              {isStartup && (
                <div
                  className="pointer-events-none absolute inset-y-0 w-16 bg-gradient-to-r from-transparent via-white/85 to-transparent"
                  style={{
                    animation: 'sfSheenSweep 1.8s ease-in-out 1.4s forwards',
                  }}
                />
              )}
            </div>
          </div>

          {/* Typewriter Brand Tagline (Startup Only) */}
          {isStartup && (
            <div className="flex flex-col items-center gap-2 min-h-[26px]">
              <p className="text-[11px] sm:text-xs font-extrabold tracking-[0.26em] text-[#0F2038] uppercase text-center">
                {typedText}
                <span
                  className="inline-block w-1.5 h-3.5 ml-1 bg-[#E89A97] align-middle rounded-sm"
                  style={{ animation: 'sfDotPulse 0.8s ease-in-out infinite' }}
                />
              </p>
            </div>
          )}

          {/* Slim Navy -> Blush Pink Progress Bar */}
          <div
            className={`bg-slate-100 rounded-full overflow-hidden border border-slate-200/70 ${
              isStartup ? 'w-52 sm:w-64 h-1.5' : 'w-28 sm:w-36 h-1'
            }`}
          >
            <div
              className="h-full bg-gradient-to-r from-[#0F2038] to-[#E89A97] rounded-full"
              style={{
                animation: `sfProgressFill ${isStartup ? '4.9s' : '0.3s'} cubic-bezier(0.22, 1, 0.36, 1) forwards`,
              }}
            />
          </div>
        </div>
      </div>
    </>
  );
}

export default function PageTransitionLoader() {
  return (
    <Suspense fallback={null}>
      <SheFindsLogoLoaderInner />
    </Suspense>
  );
}