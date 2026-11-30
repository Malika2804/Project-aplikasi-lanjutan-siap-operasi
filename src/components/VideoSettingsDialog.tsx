import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { DEFAULT_RELAXATION_VIDEO_URL } from '../data/checklistData';

interface VideoSettingsDialogProps {
  open: boolean;
  currentVideoUrl: string;
  onSave: (nextUrl: string) => void;
  onReset: () => void;
  onClose: () => void;
}

export const VideoSettingsDialog: React.FC<VideoSettingsDialogProps> = ({
  open,
  currentVideoUrl,
  onSave,
  onReset,
  onClose,
}) => {
  const [urlInput, setUrlInput] = useState(currentVideoUrl);

  useEffect(() => {
    if (open) {
      setUrlInput(currentVideoUrl);
    }
  }, [open, currentVideoUrl]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[1050] bg-black/72 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-[420px] max-h-[85vh] overflow-y-auto p-5 shadow-2xl">
        <div className="flex items-center justify-between gap-2.5 border-b border-slate-200 pb-3 mb-3.5">
          <h3 className="text-base font-extrabold text-slate-900">
            Kustomisasi Link Video YouTube
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center hover:bg-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed mb-3">
          Atur tautan YouTube untuk video edukasi Domain 6 (Relaksasi Napas Dalam). Domain 1 sampai
          5 menggunakan penjelasan tertulis terstruktur tanpa video.
        </p>

        <div className="mb-3.5">
          <label
            htmlFor="customVideoPain"
            className="block text-xs font-bold text-slate-800 mb-1.5"
          >
            Domain 6: Video Relaksasi Napas Dalam
          </label>
          <input
            id="customVideoPain"
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder={DEFAULT_RELAXATION_VIDEO_URL}
            className="w-full h-12 px-3.5 text-sm border-[1.5px] border-slate-300 rounded-xl bg-white text-slate-900 outline-none focus:border-[#0f766e] focus:ring-3 focus:ring-[#14b8a6]/25 transition-all"
          />
        </div>

        <div className="flex items-center gap-2 mt-4">
          <button
            type="button"
            onClick={() => {
              setUrlInput(DEFAULT_RELAXATION_VIDEO_URL);
              onReset();
            }}
            className="flex-1 min-h-[46px] rounded-xl bg-[#f0fdfa] border border-[#ccfbf1] text-[#0f766e] text-xs font-bold px-3 py-2 cursor-pointer hover:bg-teal-50 transition-colors"
          >
            Reset Default
          </button>
          <button
            type="button"
            onClick={() => onSave(urlInput)}
            className="flex-[1.8] min-h-[46px] rounded-xl bg-[#0f766e] hover:bg-[#115e59] active:scale-[0.98] text-white text-sm font-bold px-3.5 py-2 cursor-pointer shadow-[0_4px_12px_rgba(15,118,110,0.25)] transition-all"
          >
            Simpan Link
          </button>
        </div>
      </div>
    </div>
  );
};
