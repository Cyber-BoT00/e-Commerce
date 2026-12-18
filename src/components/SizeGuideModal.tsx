'use client';

import { X, Ruler } from 'lucide-react';

const SIZE_ROWS = [
  { size: 'S', bust: '34–36"', waist: '28–30"', length: '40"', cm: '86–91 cm' },
  { size: 'M', bust: '36–38"', waist: '30–32"', length: '41"', cm: '91–96 cm' },
  { size: 'L', bust: '38–40"', waist: '32–34"', length: '42"', cm: '96–102 cm' },
  { size: 'XL', bust: '40–42"', waist: '34–36"', length: '43"', cm: '102–107 cm' },
  { size: 'XXL', bust: '42–44"', waist: '36–38"', length: '44"', cm: '107–112 cm' },
];

export default function SizeGuideModal({
  isOpen,
  onCloseAction,
}: {
  isOpen: boolean;
  onCloseAction: () => void;
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[130] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-[#0F2038]/50 backdrop-blur-sm"
        onClick={onCloseAction}
      />
      <div className="relative z-10 w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Ruler className="w-5 h-5 text-[#E89A97]" />
            <h2 className="font-display text-xl font-bold text-[#0F2038]">Size Guide</h2>
          </div>
          <button
            type="button"
            onClick={onCloseAction}
            aria-label="Close size guide"
            className="p-2 rounded-xl hover:bg-slate-100 text-slate-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#0F2038] text-white">
                <th className="py-2.5 px-3 rounded-tl-xl">Size</th>
                <th className="py-2.5 px-3">Bust (in)</th>
                <th className="py-2.5 px-3">Waist (in)</th>
                <th className="py-2.5 px-3">Length</th>
                <th className="py-2.5 px-3 rounded-tr-xl">Bust (cm)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {SIZE_ROWS.map((row) => (
                <tr key={row.size} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-extrabold text-[#0F2038]">{row.size}</td>
                  <td className="py-2.5 px-3 text-slate-600">{row.bust}</td>
                  <td className="py-2.5 px-3 text-slate-600">{row.waist}</td>
                  <td className="py-2.5 px-3 text-slate-600">{row.length}</td>
                  <td className="py-2.5 px-3 text-slate-600">{row.cm}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-[11px] text-slate-500">
          Tip: If you are between two sizes, choose the larger size for a relaxed everyday fit.
        </p>
      </div>
    </div>
  );
}