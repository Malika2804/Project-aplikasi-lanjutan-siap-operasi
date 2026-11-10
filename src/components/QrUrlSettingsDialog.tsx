import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { DEFAULT_NETLIFY_QR_URL } from '../data/checklistData';
import { getDefaultQrWebUrl, normalizeQrWebUrl } from '../services/storageService';
import { renderQrToCanvas } from '../utils/qrCodeGenerator';

interface QrUrlSettingsDialogProps {
  open: boolean;
  currentUrl: string;
  onSave: (rawUrl: string) => void;
  onReset: () => void;
  onNotify: (type: 'success' | 'error' | 'info', text: string) => void;
  onClose: () => void;
}

export const QrUrlSettingsDialog: React.FC<QrUrlSettingsDialogProps> = ({
  open,
  currentUrl,
  onSave,
  onReset,
  onNotify,
  onClose,
}) => {
  const [rawInput, setRawInput] = useState(currentUrl);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);

  const normalizedUrl = normalizeQrWebUrl(rawInput, getDefaultQrWebUrl());

  useEffect(() => {
    if (open) {
      setRawInput(currentUrl);
    }
  }, [open, currentUrl]);

  useEffect(() => {
    if (open && previewCanvasRef.current) {
      renderQrToCanvas(previewCanvasRef.current, normalizedUrl, 320);
    }
  }, [open, normalizedUrl]);

  if (!open) return null;

  const handlePaste = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.readText) {
        const txt = await navigator.clipboard.readText();
        if (txt && txt.trim()) {
          setRawInput(txt.trim());
          return;
        }
        onNotify('info', 'Clipboard masih kosong.');
        return;
      }
    } catch {
      // ignore permission denial
    }
    onNotify('info', 'Tempel manual tautan Netlify pada kolom yang tersedia.');
  };

  return (
    <div className="fixed inset-0 z-[1050] bg-black/72 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-[420px] max-h-[85vh] overflow-y-auto p-5 shadow-2xl">
        <div className="flex items-center justify-between gap-2.5 border-b border-slate-200 pb-3 mb-3">
          <h3 className="text-base font-extrabold text-slate-900">Atur Link Netlify QR Code</h3>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center hover:bg-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed mb-3">
          Tempel alamat Netlify Anda (default:{' '}
          <code className="font-mono text-[11px] text-[#004c7a]">{DEFAULT_NETLIFY_QR_URL}</code>)
          untuk langsung diproses menjadi QR Code.
        </p>

        <div className="mb-2.5">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label htmlFor="customQrWebUrlInput" className="text-xs font-bold text-slate-800">
              Alamat Link Netlify Anda
            </label>
            <button
              type="button"
              onClick={handlePaste}
              className="px-2.5 py-1 min-h-[32px] rounded-lg bg-[#f0fdfa] border border-teal-300 text-[#0f766e] text-[11px] font-bold cursor-pointer hover:bg-teal-100"
            >
              📋 Tempel Link
            </button>
          </div>
          <input
            id="customQrWebUrlInput"
            type="text"
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
            placeholder={DEFAULT_NETLIFY_QR_URL}
            className="w-full px-3 py-2.5 text-sm border-[1.5px] border-slate-300 rounded-xl bg-white text-slate-900 outline-none focus:border-[#00629b]"
          />
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-center mt-2">
          <div className="text-[11px] font-bold text-[#004c7a] mb-1.5">
            Pratinjau QR Code Otomatis:
          </div>
          <div className="inline-block bg-white border border-slate-300 rounded-xl p-1.5">
            <canvas
              ref={previewCanvasRef}
              width={148}
              height={148}
              className="w-[132px] h-[132px] block"
            />
          </div>
          <div className="font-mono text-[10.5px] text-[#0d9488] font-bold break-all mt-1.5">
            {normalizedUrl}
          </div>
        </div>

        <div className="flex items-center gap-2 mt-3.5">
          <button
            type="button"
            onClick={() => {
              const def = getDefaultQrWebUrl();
              setRawInput(def);
              onReset();
            }}
            className="flex-1 min-h-[42px] rounded-xl bg-[#f0fdfa] border-[1.5px] border-teal-300 text-[#0f766e] text-xs font-bold px-3 py-2 cursor-pointer hover:bg-teal-100"
          >
            Reset Default
          </button>
          <button
            type="button"
            onClick={() => onSave(rawInput)}
            className="flex-[1.4] min-h-[42px] rounded-xl bg-[#00629b] text-white text-sm font-bold px-3.5 py-2 cursor-pointer hover:bg-[#004c7a]"
          >
            Simpan Link
          </button>
        </div>
      </div>
    </div>
  );
};
