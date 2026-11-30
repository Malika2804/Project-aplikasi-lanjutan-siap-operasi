import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: number;
  type: 'success' | 'error' | 'info';
  text: string;
}

interface ToastBannerProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export const ToastBanner: React.FC<ToastBannerProps> = ({ toast, onDismiss }) => {
  if (!toast) return null;

  const styles =
    toast.type === 'success'
      ? 'bg-[#d1fae5] border-[#a7f3d0] text-[#059669]'
      : toast.type === 'error'
        ? 'bg-[#ffe4e6] border-[#fecdd3] text-[#e11d48]'
        : 'bg-[#f0fdfa] border-[#ccfbf1] text-[#0f766e]';

  const Icon =
    toast.type === 'success'
      ? CheckCircle2
      : toast.type === 'error'
        ? AlertCircle
        : Info;

  return (
    <div className="fixed top-3 left-0 right-0 z-[1200] px-3.5 pointer-events-none flex justify-center">
      <div
        role="status"
        className={`pointer-events-auto w-full max-w-[432px] border rounded-xl px-3.5 py-2.5 shadow-lg flex items-start gap-2.5 ${styles}`}
      >
        <Icon className="w-4 h-4 mt-0.5 shrink-0" />
        <span className="text-xs font-semibold leading-snug flex-1">{toast.text}</span>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Tutup pesan"
          className="p-0.5 rounded hover:bg-black/5 cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
