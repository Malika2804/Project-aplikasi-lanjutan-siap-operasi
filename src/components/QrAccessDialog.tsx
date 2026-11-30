import React, { useEffect, useRef, useState } from 'react';
import { Lock, X } from 'lucide-react';
import { AppMode } from '../types/models';
import {
  downloadNetlifyZipBundle,
  downloadStandaloneIndexHtml,
} from '../utils/cryptoAndExport';
import {
  downloadQrPosterPng,
  getQrShareUrl,
  isNetlifyHostedUrl,
  isUnconfiguredQrUrl,
  renderQrToCanvas,
} from '../utils/qrCodeGenerator';

interface QrAccessDialogProps {
  open: boolean;
  baseQrUrl: string;
  appMode: AppMode;
  unlockedIntervention: boolean;
  unlockedControl: boolean;
  onOpenUrlSettings: () => void;
  onRequestStaffAuth: (targetMode: AppMode) => void;
  onNotify: (type: 'success' | 'error' | 'info', text: string) => void;
  onClose: () => void;
}

export const QrAccessDialog: React.FC<QrAccessDialogProps> = ({
  open,
  baseQrUrl,
  appMode,
  unlockedIntervention,
  unlockedControl,
  onOpenUrlSettings,
  onRequestStaffAuth,
  onNotify,
  onClose,
}) => {
  // Mode awal QR disesuaikan dengan mode aplikasi saat ini agar masing-masing fokus
  const [shareMode, setShareMode] = useState<AppMode>(appMode);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (open) {
      setShareMode(appMode);
    }
  }, [open, appMode]);

  const activeShareUrl = getQrShareUrl(baseQrUrl, shareMode);
  const unconfigured = isUnconfiguredQrUrl(baseQrUrl);
  const netlifyHosted = isNetlifyHostedUrl(baseQrUrl);

  useEffect(() => {
    if (open && canvasRef.current) {
      renderQrToCanvas(canvasRef.current, activeShareUrl, 520);
    }
  }, [open, activeShareUrl]);

  if (!open) return null;

  const handleCopyUrl = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(activeShareUrl);
        onNotify('success', 'Tautan berhasil disalin!');
        return;
      }
    } catch {
      // fallback message
    }
    onNotify('info', `Salin manual tautan: ${activeShareUrl}`);
  };

  const handleDownloadZip = async () => {
    try {
      await downloadNetlifyZipBundle();
      onNotify('success', 'Paket siap-operasi-netlify.zip berhasil diunduh.');
    } catch {
      onNotify('error', 'Gagal menyiapkan paket ZIP Netlify.');
    }
  };

  const handleDownloadHtml = async () => {
    try {
      await downloadStandaloneIndexHtml();
      onNotify('success', 'Berkas index.html berhasil diunduh.');
    } catch {
      onNotify('error', 'Gagal menyiapkan berkas index.html.');
    }
  };

  const handleSelectMode = (targetMode: AppMode) => {
    if (targetMode === shareMode) return;

    // Jika responden/petugas di mode kontrol ingin beralih ke QR intervensi:
    if (targetMode === 'intervensi') {
      if (appMode === 'kontrol' && !unlockedIntervention) {
        onRequestStaffAuth('intervensi');
        return;
      }
      setShareMode('intervensi');
      return;
    }

    // Jika responden/petugas di mode intervensi ingin beralih ke QR kontrol:
    if (targetMode === 'kontrol') {
      if (appMode === 'intervensi' && !unlockedControl) {
        onRequestStaffAuth('kontrol');
        return;
      }
      setShareMode('kontrol');
      return;
    }
  };

  const isInterventionLocked = appMode === 'kontrol' && !unlockedIntervention;
  const isControlLocked = appMode === 'intervensi' && !unlockedControl;

  return (
    <div className="fixed inset-0 z-[1050] bg-black/72 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-[420px] max-h-[85vh] overflow-y-auto p-5 shadow-2xl text-center">
        <div className="flex items-center justify-between gap-2.5 border-b border-slate-200 pb-3 mb-3 text-left">
          <div>
            <h3 className="text-base font-extrabold text-slate-900">QR Code Akses Aplikasi</h3>
            <div className="text-[11.5px] text-[#0f766e] font-semibold">
              Langsung ke Google Chrome atau Safari
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center hover:bg-slate-200 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {unconfigured ? (
          <div className="rounded-xl px-3 py-2.5 text-left my-2 text-[11.5px] leading-relaxed bg-amber-50 border border-amber-200 text-amber-900">
            <strong>Link Online Belum Dipasang:</strong> Klik{' '}
            <strong>1. Unduh Paket ZIP Siap Netlify</strong> di bawah, lalu unggah file{' '}
            <code>siap-operasi-netlify.zip</code> ke <strong>app.netlify.com/drop</strong> agar
            HTML langsung diproses menjadi QR Code!
          </div>
        ) : netlifyHosted ? (
          <div className="rounded-xl px-3 py-2.5 text-left my-2 text-[11.5px] leading-relaxed bg-emerald-50 border border-emerald-200 text-emerald-900">
            <strong>Terhubung ke Netlify:</strong> Aplikasi web aktif
            di Netlify dan siap di-scan kamera HP pasien langsung ke Google Chrome atau Safari.
          </div>
        ) : (
          <div className="rounded-xl px-3 py-2.5 text-left my-2 text-[11.5px] leading-relaxed bg-emerald-50 border border-emerald-200 text-emerald-900">
            <strong>Link Aktif Siap Dipindai:</strong> Pasien dapat langsung mengarahkan kamera HP
            ke QR di bawah untuk membuka di Google Chrome atau Safari.
          </div>
        )}

        <div className="flex justify-center my-3">
          <div className="bg-white border-[1.5px] border-slate-200 rounded-2xl p-3 shadow-xs">
            <canvas
              ref={canvasRef}
              width={240}
              height={240}
              className="w-[216px] h-[216px] block"
            />
          </div>
        </div>

        {/* Pemilih QR Code dengan proteksi timbal balik */}
        <div className="flex items-center gap-2 mb-2">
          <button
            type="button"
            onClick={() => handleSelectMode('intervensi')}
            className={`flex-1 min-h-[42px] rounded-xl text-xs font-bold px-2.5 py-2 cursor-pointer flex items-center justify-center gap-1.5 transition-all ${
              shareMode === 'intervensi'
                ? 'bg-[#0f766e] text-white shadow-xs'
                : 'bg-[#f0fdfa] border border-[#ccfbf1] text-[#0f766e] hover:bg-teal-50'
            }`}
          >
            <span>QR Intervensi</span>
            {isInterventionLocked && <Lock className="w-3.5 h-3.5 shrink-0" />}
          </button>
          <button
            type="button"
            onClick={() => handleSelectMode('kontrol')}
            className={`flex-1 min-h-[42px] rounded-xl text-xs font-bold px-2.5 py-2 cursor-pointer flex items-center justify-center gap-1.5 transition-all ${
              shareMode === 'kontrol'
                ? 'bg-[#0f766e] text-white shadow-xs'
                : 'bg-[#f0fdfa] border border-[#ccfbf1] text-[#0f766e] hover:bg-teal-50'
            }`}
          >
            <span>QR Kontrol</span>
            {isControlLocked && <Lock className="w-3.5 h-3.5 shrink-0" />}
          </button>
        </div>

        <div className="text-[11px] text-slate-500 mb-2.5 text-left leading-tight">
          {shareMode === 'intervensi'
            ? 'Tautan QR ini diarahkan untuk edukasi pra-bedah 6 Domain & kuesioner APAIS.'
            : 'Tautan QR ini diarahkan untuk pengisian kuesioner APAIS kelompok kontrol.'}
        </div>

        <div className="bg-[#f8fafc] border border-slate-200 rounded-xl px-2.5 py-2 font-mono text-[11px] font-semibold text-[#0f766e] break-all mb-3">
          {activeShareUrl}
        </div>

        <div className="bg-[#f0fdfa] border border-[#ccfbf1] rounded-xl p-3 text-left mb-3.5">
          <div className="font-bold text-[#0f766e] text-xs mb-1">
            Cara Scan Pasien (Tanpa Instal Aplikasi):
          </div>
          <div className="text-[11.5px] text-slate-700 leading-relaxed mb-1">
            • <strong>iPhone / iPad:</strong> Buka aplikasi Kamera bawaan, arahkan ke QR di atas,
            lalu ketuk notifikasi kuning untuk masuk ke <strong>Safari</strong>.
          </div>
          <div className="text-[11.5px] text-slate-700 leading-relaxed">
            • <strong>HP Android:</strong> Buka Kamera atau Google Lens, arahkan ke QR di atas,
            lalu ketuk tautan untuk masuk ke <strong>Google Chrome</strong>.
          </div>
        </div>

        <button
          type="button"
          onClick={() => downloadQrPosterPng(activeShareUrl, shareMode)}
          className="w-full min-h-[46px] bg-[#0f766e] hover:bg-[#115e59] active:scale-[0.98] text-white text-sm font-bold px-3.5 py-2.5 rounded-xl flex items-center justify-center gap-2 cursor-pointer mb-2.5 shadow-[0_4px_12px_rgba(15,118,110,0.25)] transition-all"
        >
          <span>📥</span>
          <span>Unduh Kartu QR Siap Cetak (PNG)</span>
        </button>

        <div className="flex items-center gap-2 mb-3">
          <button
            type="button"
            onClick={handleCopyUrl}
            className="flex-1 min-h-[42px] rounded-xl bg-[#f0fdfa] border border-[#ccfbf1] text-[#0f766e] text-xs font-bold px-2.5 py-2 cursor-pointer hover:bg-teal-50 transition-colors"
          >
            📋 Salin Link
          </button>
          <a
            href={activeShareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-[1.25] min-h-[42px] rounded-xl bg-[#0284c7] hover:bg-[#0369a1] text-white text-xs font-bold px-3 py-2 flex items-center justify-center no-underline transition-colors"
          >
            🌐 Buka di Browser
          </a>
        </div>

        <div className="bg-[#f8fafc] border border-slate-200 rounded-xl p-3 text-left mb-3">
          <div className="font-extrabold text-[#0f766e] text-xs mb-1">
            Paket Siap Unggah ke Netlify:
          </div>
          <div className="text-[11px] text-slate-600 leading-relaxed mb-2">
            Netlify Drop mewajibkan format <strong>.zip</strong>. Unduh
            paket ZIP di bawah, unggah ke <strong>app.netlify.com/drop</strong>, dan halaman
            Netlify akan otomatis aktif menjadi QR Code siap scan.
          </div>
          <button
            type="button"
            onClick={handleDownloadZip}
            className="w-full min-h-[42px] bg-[#0f766e] hover:bg-[#115e59] text-white text-xs font-bold px-3 py-2 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer mb-2 transition-colors shadow-2xs"
          >
            <span>📦</span>
            <span>1. Unduh Paket ZIP Siap Netlify</span>
          </button>
          <div className="flex items-center gap-2">
            <a
              href="https://app.netlify.com/drop"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-[1.2] min-h-[38px] rounded-lg bg-white border border-[#ccfbf1] text-[#0f766e] text-xs font-bold px-2.5 py-1.5 flex items-center justify-center no-underline hover:bg-teal-50 transition-colors"
            >
              🚀 2. Buka Netlify Drop
            </a>
            <button
              type="button"
              onClick={handleDownloadHtml}
              className="flex-1 min-h-[38px] rounded-lg bg-white border border-slate-200 text-slate-700 text-xs font-bold px-2.5 py-1.5 cursor-pointer hover:bg-slate-50 transition-colors"
            >
              📄 File HTML
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenUrlSettings}
          className="w-full min-h-[42px] rounded-xl bg-slate-50 border border-slate-200 text-slate-600 text-xs font-bold px-3 py-2 cursor-pointer hover:bg-slate-100 transition-colors"
        >
          🔒 Ubah Link Netlify QR
        </button>
      </div>
    </div>
  );
};
