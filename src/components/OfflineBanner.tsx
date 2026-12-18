'use client';

import { useEffect, useState } from 'react';
import { WifiOff, RefreshCw } from 'lucide-react';

export default function OfflineBanner() {
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const updateStatus = () => setOffline(!navigator.onLine);
    updateStatus();
    window.addEventListener('online', updateStatus);
    window.addEventListener('offline', updateStatus);
    return () => {
      window.removeEventListener('online', updateStatus);
      window.removeEventListener('offline', updateStatus);
    };
  }, []);

  if (!offline) return null;

  return (
    <div
      role="alert"
      className="fixed top-16 sm:top-[72px] inset-x-0 z-[90] bg-rose-600 text-white px-4 py-2.5 text-xs font-bold flex items-center justify-center gap-3 shadow-md"
    >
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>You appear to be offline. Check your connection.</span>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="inline-flex items-center gap-1 bg-white/20 hover:bg-white/30 px-2.5 py-1 rounded-full transition"
      >
        <RefreshCw className="w-3 h-3" />
        Retry
      </button>
    </div>
  );
}