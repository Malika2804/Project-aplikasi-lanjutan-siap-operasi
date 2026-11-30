import React from 'react';
import { FONT_SCALE_PRESETS } from '../types/models';

interface AccessibilityFontControlBarProps {
  fontIndex: number;
  onChangeIndex: (nextIndex: number) => void;
}

export const AccessibilityFontControlBar: React.FC<AccessibilityFontControlBarProps> = ({
  fontIndex,
  onChangeIndex,
}) => {
  const isMin = fontIndex <= 0;
  const isNormal = fontIndex === 1;
  const isMax = fontIndex >= FONT_SCALE_PRESETS.length - 1;

  return (
    <div className="bg-gradient-to-r from-[#f0f9ff] via-[#eef8ff] to-[#f0fdfa] border-t border-b border-[#dbeafe] px-3 py-1.5 flex items-center justify-between gap-2">
      {/* Icon Badge without text label */}
      <div className="flex items-center gap-1.5 shrink-0">
        <span className="text-[#00629b] font-black text-[11.5px] bg-white border border-[#bfdbfe] rounded-lg px-2 py-1 leading-none shrink-0 shadow-2xs">
          Aa
        </span>
      </div>

      {/* Button Controls: A-, Standar, A+ (Lansia) */}
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          disabled={isMin}
          onClick={() => onChangeIndex(Math.max(0, fontIndex - 1))}
          className={`h-8 px-2.5 rounded-lg text-[11.5px] font-extrabold border cursor-pointer transition-all shadow-2xs whitespace-nowrap shrink-0 ${
            fontIndex === 0
              ? 'bg-[#00629b] border-[#00629b] text-white shadow-xs'
              : 'border-[#93c5fd] bg-white text-[#00629b] hover:bg-sky-50 disabled:opacity-40 disabled:cursor-not-allowed'
          }`}
          title="Kecilkan teks (A-)"
        >
          A-
        </button>
        <button
          type="button"
          onClick={() => onChangeIndex(1)}
          className={`h-8 px-3 rounded-lg text-[11.5px] font-extrabold border cursor-pointer transition-all whitespace-nowrap shrink-0 ${
            isNormal
              ? 'bg-[#00629b] border-[#00629b] text-white shadow-xs'
              : 'bg-white border-[#93c5fd] text-[#00629b] hover:bg-sky-50 shadow-2xs'
          }`}
          title="Ukuran standar"
        >
          Standar
        </button>
        <button
          type="button"
          disabled={isMax}
          onClick={() => onChangeIndex(Math.min(FONT_SCALE_PRESETS.length - 1, fontIndex + 1))}
          className={`h-8 px-3 rounded-lg text-[11.5px] font-extrabold border cursor-pointer transition-all shadow-xs whitespace-nowrap shrink-0 ${
            fontIndex >= 2
              ? 'bg-[#0d9488] border-[#0d9488] text-white'
              : 'border-[#0d9488] bg-teal-50 text-[#0d9488] hover:bg-[#0d9488] hover:text-white disabled:opacity-40 disabled:cursor-not-allowed'
          }`}
          title="Perbesar teks (Ramah Lansia)"
        >
          A+ (Lansia)
        </button>
      </div>
    </div>
  );
};
