import React from 'react';
import { ExternalLink, X } from 'lucide-react';

interface YouTubeVideoDialogProps {
  open: boolean;
  videoUrl: string;
  onMarkCompleted: () => void;
  onClose: () => void;
}

function getYoutubeId(url: string): string | null {
  const match = String(url || '').match(
    /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|shorts\/|watch\?v=|watch\?.+&v=))([\w-]{11})/
  );
  return match ? match[1] : null;
}

export const YouTubeVideoDialog: React.FC<YouTubeVideoDialogProps> = ({
  open,
  videoUrl,
  onMarkCompleted,
  onClose,
}) => {
  if (!open) return null;

  const videoId = getYoutubeId(videoUrl);
  const embedSrc = videoId
    ? `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&playsinline=1&rel=0`
    : videoUrl;

  return (
    <div className="fixed inset-0 z-[1050] bg-black/72 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-[420px] max-h-[85vh] overflow-y-auto p-5 shadow-2xl">
        <div className="flex items-center justify-between gap-2.5 border-b border-slate-200 pb-3 mb-3.5">
          <h3 className="text-base font-extrabold text-slate-900">
            Video Relaksasi Napas Dalam
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center hover:bg-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="relative w-full pb-[56.25%] bg-black rounded-xl overflow-hidden mb-3">
          <iframe
            src={embedSrc}
            title="Video Relaksasi Napas Dalam"
            referrerPolicy="strict-origin-when-cross-origin"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 w-full h-full border-0"
          />
        </div>

        <p className="text-[11px] text-slate-600 leading-relaxed mb-2.5">
          Bila pemutar tertanam diblokir browser lokal iPhone, ketuk{' '}
          <strong>Buka di Aplikasi YouTube</strong> di bawah.
        </p>

        <a
          href={videoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full min-h-[46px] bg-[#0f766e] hover:bg-[#115e59] active:scale-[0.98] text-white text-sm font-bold px-3.5 py-2.5 rounded-xl flex items-center justify-center gap-2 no-underline mb-2.5 shadow-[0_4px_12px_rgba(15,118,110,0.25)] transition-all"
        >
          <ExternalLink className="w-4 h-4" />
          <span>Buka di Aplikasi YouTube</span>
        </a>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onMarkCompleted}
            className="flex-[1.35] min-h-[42px] rounded-xl bg-[#f0fdfa] border border-[#ccfbf1] text-[#0f766e] text-xs font-bold px-3 py-2 cursor-pointer hover:bg-teal-50 transition-colors"
          >
            ✓ Tandai Selesai
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 min-h-[42px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold px-3 py-2 cursor-pointer transition-colors"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
