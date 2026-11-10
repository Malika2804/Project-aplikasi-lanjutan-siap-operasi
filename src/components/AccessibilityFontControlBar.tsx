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
  const currentPreset = FONT_SCALE_PRESETS[fontIndex] ?? FONT_SCALE_PRESETS[1];
  const isMin = fontIndex <= 0;
  const isNormal = fontIndex === 1;
  const isMax = fontIndex >= FONT_SCALE_PRESETS.length - 1;

  return (
    <div className="bg-[#eef8ff] border-t border-blue-100 px-3.5 py-1.5 flex items-center justify-between gap-2">
      <div className="flex items-center gap-1.5 min-w-0 flex-1">
        <span className="text-[#00629b] font-extrabold text-xs bg-white border border-blue-200 rounded-md px-1.5 py-0.5 leading-none shrink-0">
          Aa
        </span>
        <span className="text-[11.5px] text-[#004c7a] font-bold truncate">
          {currentPreset.label}
        </span>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          disabled={isMin}
          onClick={() => onChangeIndex(Math.max(0, fontIndex - 1))}
          className="h-[30px] px-2.5 rounded-[7px] text-xs font-bold border border-blue-300 bg-white text-[#00629b] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition-colors hover:bg-blue-50"
        >
          A-
        </button>
        <button
          type="button"
          onClick={() => onChangeIndex(1)}
          className={`h-[30px] px-2.5 rounded-[7px] text-xs font-bold border cursor-pointer transition-colors ${
            isNormal
              ? 'bg-[#00629b] border-[#00629b] text-white'
              : 'bg-white border-blue-300 text-[#00629b] hover:bg-blue-50'
          }`}
        >
          Normal
        </button>
        <button
          type="button"
          disabled={isMax}
          onClick={() => onChangeIndex(Math.min(FONT_SCALE_PRESETS.length - 1, fontIndex + 1))}
          className="h-[30px] px-2.5 rounded-[7px] text-[12.5px] font-extrabold border border-[#0d9488] bg-[#0d9488] text-white disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition-colors hover:bg-[#0f766e]"
        >
          A+
        </button>
      </div>
    </div>
  );
};
