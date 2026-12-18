'use client';

import { X, ZoomIn, ZoomOut } from 'lucide-react';
import { useState } from 'react';

export default function ImageLightbox({
  imageUrl,
  alt,
  onCloseAction,
}: {
  imageUrl: string | null;
  alt: string;
  onCloseAction: () => void;
}) {
  const [zoomed, setZoomed] = useState(false);

  if (!imageUrl) return null;

  return (
    <div className="fixed inset-0 z-[140] bg-[#0F2038]/95 backdrop-blur-md flex flex-col items-center justify-center p-4">
      <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
        <button
          type="button"
          onClick={() => setZoomed((z) => !z)}
          aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
          className="p-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white transition"
        >
          {zoomed ? <ZoomOut className="w-5 h-5" /> : <ZoomIn className="w-5 h-5" />}
        </button>
        <button
          type="button"
          onClick={() => {
            setZoomed(false);
            onCloseAction();
          }}
          aria-label="Close fullscreen image"
          className="p-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white transition"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="max-w-4xl max-h-[85vh] overflow-auto rounded-2xl">
        <img
          src={imageUrl}
          alt={alt}
          onClick={() => setZoomed((z) => !z)}
          className={`transition-transform duration-300 cursor-zoom-in rounded-xl ${
            zoomed ? 'scale-150 cursor-zoom-out' : 'scale-100'
          } max-h-[85vh] w-auto object-contain`}
        />
      </div>
    </div>
  );
}