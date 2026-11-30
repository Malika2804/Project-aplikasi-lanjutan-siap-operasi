import React, { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, Lock, X } from 'lucide-react';
import { STAFF_ACCESS_PASSWORD, STAFF_PASSWORD_SHA256 } from '../data/checklistData';
import { ProtectedMenuTarget } from '../types/models';
import { sha256Hex } from '../utils/cryptoAndExport';

export type ProtectedAuthTarget =
  | ProtectedMenuTarget
  | 'qr_intervention'
  | 'qr_control';

interface StaffPasswordDialogProps {
  target: ProtectedAuthTarget | null;
  onClose: () => void;
  onSuccess: (target: ProtectedAuthTarget) => void;
}

export const StaffPasswordDialog: React.FC<StaffPasswordDialogProps> = ({
  target,
  onClose,
  onSuccess,
}) => {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [hasError, setHasError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (target) {
      setPassword('');
      setShowPassword(false);
      setHasError(false);
      const t = setTimeout(() => {
        inputRef.current?.focus();
      }, 60);
      return () => clearTimeout(t);
    }
  }, [target]);

  if (!target) return null;

  const targetLabel =
    target === 'qr_intervention'
      ? 'Akses QR Code Kelompok Intervensi'
      : target === 'qr_control'
        ? 'Akses QR Code Kelompok Kontrol'
        : target === ProtectedMenuTarget.Video
          ? 'Kustomisasi Link Video YouTube'
          : target === ProtectedMenuTarget.QrUrl
            ? 'Pengaturan Link Tujuan QR Code'
            : 'Rekap Data Riset APAIS';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = password.trim();
    const isMatch =
      trimmed === STAFF_ACCESS_PASSWORD || sha256Hex(trimmed) === STAFF_PASSWORD_SHA256;

    if (!isMatch) {
      setHasError(true);
      return;
    }
    onSuccess(target);
  };

  return (
    <div className="fixed inset-0 z-[1050] bg-black/72 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-[420px] max-h-[85vh] overflow-y-auto p-5 shadow-2xl">
        <div className="flex items-center justify-between gap-2.5 border-b border-slate-200 pb-3 mb-3.5">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#0f766e]" />
            <h3 className="text-base font-extrabold text-slate-900">Akses Khusus Petugas</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center hover:bg-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed mb-3.5">
          Masukkan kata sandi petugas/peneliti untuk membuka <strong>{targetLabel}</strong>.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="mb-2.5">
            <label
              htmlFor="staffPasswordInput"
              className="block text-xs font-bold text-slate-800 mb-1.5"
            >
              Password Petugas
            </label>
            <div className="relative">
              <input
                ref={inputRef}
                id="staffPasswordInput"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (hasError) setHasError(false);
                }}
                autoComplete="off"
                placeholder="Masukkan kata sandi petugas"
                className="w-full h-12 px-3.5 pr-10 text-base border-[1.5px] border-slate-300 rounded-xl bg-white text-slate-900 outline-none focus:border-[#0f766e] focus:ring-3 focus:ring-[#14b8a6]/25 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700 p-1 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {hasError && (
            <div className="bg-rose-50 border border-rose-200 text-[#e11d48] px-3.5 py-2.5 rounded-xl text-xs font-semibold mt-2.5">
              Password salah. Menu ini khusus untuk petugas/peneliti.
            </div>
          )}

          <div className="flex items-center gap-2 mt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 min-h-[46px] rounded-xl bg-[#f0fdfa] border border-[#ccfbf1] text-[#0f766e] text-xs font-bold px-3 py-2 cursor-pointer hover:bg-teal-50 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              className="flex-[1.4] min-h-[46px] rounded-xl bg-[#0f766e] hover:bg-[#115e59] active:scale-[0.98] text-white text-sm font-bold px-3.5 py-2 cursor-pointer shadow-[0_4px_12px_rgba(15,118,110,0.25)] transition-all"
            >
              Buka Akses
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
