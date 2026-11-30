import React from 'react';
import { CloudUpload, QrCode, Video } from 'lucide-react';
import { AppMode, ProtectedMenuTarget } from '../types/models';
import { AccessibilityFontControlBar } from './AccessibilityFontControlBar';

interface AppHeaderProps {
  appMode: AppMode;
  sessionsCount: number;
  progressPercent: number;
  fontIndex: number;
  socialBrowser: { active: boolean; isIOS: boolean };
  onChangeFontIndex: (nextIndex: number) => void;
  onOpenQrModal: () => void;
  onRequestProtectedMenu: (target: ProtectedMenuTarget) => void;
  onOpenSystemBrowser: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  appMode,
  sessionsCount,
  progressPercent,
  fontIndex,
  socialBrowser,
  onChangeFontIndex,
  onOpenQrModal,
  onRequestProtectedMenu,
  onOpenSystemBrowser,
}) => {
  return (
    <div className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/60 shadow-[0_2px_8px_-2px_rgba(15,118,110,0.04)]">
      <header className="px-3 pt-2.5 pb-2 flex items-center justify-between gap-1.5">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <div className="w-9 h-9 shrink-0 rounded-xl bg-[#ccfbf1]/60 text-[#0f766e] flex items-center justify-center border border-[#ccfbf1] shadow-2xs overflow-hidden">
            <img
              src="/assets/app_icon_siapoperasi.jpg"
              alt="Logo Siap Operasi"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-[15.5px] sm:text-[17px] font-black text-[#00629b] tracking-tight leading-tight whitespace-nowrap">
              Siap Operasi
            </h1>
            <div className="flex items-center flex-wrap gap-x-1 gap-y-0.5 text-[10.5px] sm:text-[11.5px] leading-tight mt-0.5">
              <span
                className={`font-extrabold whitespace-nowrap ${
                  appMode === 'kontrol' ? 'text-blue-700' : 'text-[#0d9488]'
                }`}
              >
                {appMode === 'kontrol' ? 'Kontrol' : 'Intervensi'}
              </span>
              <span className="text-slate-300" aria-hidden="true">
                ·
              </span>
              <span className="text-slate-600 font-semibold whitespace-nowrap">
                Edukasi Pra-Bedah
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenQrModal}
            title="QR Code Akses"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#f0fdfa] border border-[#99f6e4] text-[#0d9488] flex items-center justify-center cursor-pointer hover:bg-teal-100 transition-colors shadow-2xs"
          >
            <QrCode className="w-[18px] h-[18px] sm:w-5 sm:h-5" />
          </button>

          {appMode !== 'kontrol' && (
            <button
              type="button"
              onClick={() => onRequestProtectedMenu(ProtectedMenuTarget.Video)}
              title="Pengaturan Video"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-rose-50 border border-rose-200 text-[#e11d48] hover:bg-rose-100 flex items-center justify-center cursor-pointer transition-colors shadow-2xs"
            >
              <Video className="w-[18px] h-[18px] sm:w-5 sm:h-5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => onRequestProtectedMenu(ProtectedMenuTarget.Research)}
            title="Rekap Data Riset (Khusus Petugas)"
            className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-indigo-50 border border-indigo-200 text-[#4f46e5] hover:bg-indigo-100 flex items-center justify-center cursor-pointer transition-colors shadow-2xs"
          >
            <CloudUpload className="w-[18px] h-[18px] sm:w-5 sm:h-5" />
            {sessionsCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-[#e11d48] text-white text-[10px] font-black px-1.5 py-0.5 rounded-full leading-none shadow-xs">
                {sessionsCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Clinical Step Progress Bar */}
      <div className="w-full h-2 bg-slate-100 relative overflow-hidden border-b border-slate-200/50">
        <div
          className="h-full bg-gradient-to-r from-[#00629b] via-[#0d9488] to-[#10b981] transition-all duration-500 ease-out rounded-r-full shadow-2xs"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <AccessibilityFontControlBar fontIndex={fontIndex} onChangeIndex={onChangeFontIndex} />

      {socialBrowser.active && (
        <div className="bg-[#f0fdfa] border-t border-[#ccfbf1] px-4 py-2 flex items-center justify-between gap-2.5">
          <span className="text-[11.5px] text-[#0f766e] font-semibold leading-snug">
            {socialBrowser.isIOS
              ? 'Untuk pengalaman terbaik, ketuk ikon Safari di pojok layar untuk membuka langsung di Safari.'
              : 'Buka halaman ini langsung di aplikasi Google Chrome.'}
          </span>
          {!socialBrowser.isIOS && (
            <button
              type="button"
              onClick={onOpenSystemBrowser}
              className="bg-[#0f766e] hover:bg-[#115e59] text-white rounded-lg px-2.5 py-1.5 text-[11.5px] font-bold whitespace-nowrap cursor-pointer transition-colors"
            >
              Buka Chrome
            </button>
          )}
        </div>
      )}
    </div>
  );
};
