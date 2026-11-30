import React from 'react';
import { X } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'primary' | 'danger';
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  message,
  confirmLabel = 'Lanjutkan',
  cancelLabel = 'Batal',
  variant = 'primary',
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[1100] bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-[400px] p-5 shadow-2xl">
        <div className="flex items-center justify-between gap-2.5 border-b border-slate-200 pb-3 mb-3.5">
          <h3 className="text-base font-extrabold text-slate-900">{title}</h3>
          <button
            type="button"
            onClick={onCancel}
            className="w-9 h-9 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center hover:bg-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-[13px] text-slate-600 leading-relaxed mb-4">{message}</p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 min-h-[44px] rounded-xl bg-[#f0fdfa] border border-[#ccfbf1] text-[#0f766e] text-xs font-bold px-3 py-2 cursor-pointer hover:bg-teal-50 transition-colors"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`flex-[1.3] min-h-[44px] rounded-xl text-white text-xs font-bold px-3 py-2 cursor-pointer transition-all active:scale-[0.98] ${
              variant === 'danger'
                ? 'bg-[#e11d48] hover:bg-rose-700 shadow-[0_4px_12px_rgba(225,29,72,0.25)]'
                : 'bg-[#0f766e] hover:bg-[#115e59] shadow-[0_4px_12px_rgba(15,118,110,0.25)]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
