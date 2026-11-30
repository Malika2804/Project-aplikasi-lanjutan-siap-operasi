import React, { useEffect, useState } from 'react';
import { Copy, Download, ExternalLink, FileSpreadsheet, RefreshCw, Trash2, X } from 'lucide-react';
import { DEFAULT_GOOGLE_SHEET_WEB_APP_URL } from '../data/checklistData';
import { GOOGLE_APPS_SCRIPT_CODE } from '../data/googleAppsScriptTemplate';
import {
  exportSessionsToCsv,
  exportSessionsToExcel,
  resendSessionStagesToGoogleSheets,
} from '../services/googleSheetsSyncService';
import { isValidSheetsWebAppUrl } from '../services/storageService';
import { countCompletedDomains, PatientSession } from '../types/models';

interface ResearchDataDialogProps {
  open: boolean;
  sessions: PatientSession[];
  sheetsWebhookUrl: string;
  onSaveSheetsUrl: (url: string) => void;
  onResetSheetsUrl: () => void;
  onDeleteSession: (id: number) => void;
  onRequestClearAll: () => void;
  onNotify: (type: 'success' | 'error' | 'info', text: string) => void;
  onClose: () => void;
}

export const ResearchDataDialog: React.FC<ResearchDataDialogProps> = ({
  open,
  sessions,
  sheetsWebhookUrl,
  onSaveSheetsUrl,
  onResetSheetsUrl,
  onDeleteSession,
  onRequestClearAll,
  onNotify,
  onClose,
}) => {
  const [urlInput, setUrlInput] = useState(sheetsWebhookUrl);
  const [resendingId, setResendingId] = useState<number | null>(null);
  const [showScriptPreview, setShowScriptPreview] = useState(false);

  useEffect(() => {
    if (open) {
      setUrlInput(isValidSheetsWebAppUrl(sheetsWebhookUrl) ? sheetsWebhookUrl : '');
      setShowScriptPreview(false);
    }
  }, [open, sheetsWebhookUrl]);

  if (!open) return null;

  const handleExportCsv = () => {
    const ok = exportSessionsToCsv(sessions);
    if (!ok) {
      onNotify('info', 'Belum ada data responden untuk diekspor.');
    } else {
      onNotify('success', 'Berkas CSV rekap APAIS berhasil diunduh.');
    }
  };

  const handleExportExcel = () => {
    const ok = exportSessionsToExcel(sessions);
    if (!ok) {
      onNotify('error', 'Gagal membuat file Google Sheet (.xlsx).');
    } else {
      onNotify(
        'success',
        sessions.length === 0
          ? 'Template file Google Sheet (.xlsx) 4 tab berhasil diunduh.'
          : 'File Google Sheet (.xlsx) dengan 4 tab rekap data berhasil diunduh!'
      );
    }
  };

  const handleResend = async (session: PatientSession) => {
    setResendingId(session.id);
    const res = await resendSessionStagesToGoogleSheets(session);
    setResendingId(null);
    onNotify(res.ok ? 'success' : 'error', res.message);
  };

  const handleCopyScript = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_CODE);
        onNotify(
          'success',
          'Skrip Apps Script berhasil disalin! Buka sheets.new, lalu tempel di Ekstensi > Apps Script.'
        );
        return;
      }
    } catch {
      // fallback
    }
    setShowScriptPreview(true);
    onNotify('info', 'Salin seluruh isi kode skrip pada kotak di bawah.');
  };

  return (
    <div className="fixed inset-0 z-[1050] bg-black/72 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-[440px] max-h-[88vh] overflow-y-auto p-5 shadow-2xl">
        <div className="flex items-center justify-between gap-2.5 border-b border-slate-200 pb-3 mb-3.5">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-[#0f766e]" />
            <h3 className="text-base font-extrabold text-slate-900">Rekap Data Riset APAIS</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center hover:bg-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Card Pembuat Google Sheets & Skrip Otomatis */}
        <div className="bg-gradient-to-br from-[#f0fdfa] to-[#ffffff] border border-[#ccfbf1] rounded-2xl p-3.5 mb-3.5 shadow-2xs">
          <div className="flex items-center justify-between gap-1.5 mb-1.5">
            <span className="text-[12px] font-extrabold text-[#0f766e]">
              ⚡ Skrip Google Sheets (Pemisah Intervensi &amp; Kontrol)
            </span>
          </div>
          <p className="text-[11px] text-slate-600 leading-relaxed mb-2.5">
            Skrip ini otomatis memisahkan data responden ke tab <strong>Data_Intervensi</strong>,{' '}
            <strong>Rekap_Intervensi</strong>, <strong>Data_Kontrol</strong>, dan{' '}
            <strong>Rekap_Kontrol</strong>, serta <strong>menolak data ganda</strong> dengan kode &amp; tahap yang sama.
          </p>
          <div className="flex items-center gap-2 mb-2">
            <button
              type="button"
              onClick={handleCopyScript}
              className="flex-1 min-h-[40px] rounded-xl bg-[#0f766e] hover:bg-[#115e59] active:scale-[0.98] text-white text-xs font-bold px-3 py-1.5 flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs transition-all"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Salin Skrip Apps Script</span>
            </button>
            <a
              href="https://sheets.new"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[40px] rounded-xl bg-white border border-[#ccfbf1] hover:bg-teal-50 text-[#0f766e] text-xs font-bold px-3 py-1.5 flex items-center justify-center gap-1.5 no-underline transition-colors"
            >
              <span>sheets.new</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <button
            type="button"
            onClick={() => setShowScriptPreview((prev: boolean) => !prev)}
            className="text-[11px] text-[#0f766e] hover:underline font-semibold block text-left cursor-pointer"
          >
            {showScriptPreview ? '▲ Sembunyikan Kode Skrip' : '▼ Lihat / Salin Manual Kode Skrip'}
          </button>

          {showScriptPreview && (
            <div className="mt-2.5">
              <textarea
                readOnly
                value={GOOGLE_APPS_SCRIPT_CODE}
                rows={7}
                className="w-full p-2.5 text-[10.5px] font-mono bg-white border border-slate-300 rounded-xl text-slate-800 outline-none select-all"
                onClick={(e) => (e.target as HTMLTextAreaElement).select()}
              />
              <div className="text-[10px] text-slate-500 mt-1">
                Langkah: Buka sheets.new &gt; Ekstensi &gt; Apps Script &gt; Hapus teks lama &gt; Tempel kode ini &gt; Deploy as Web App (Anyone).
              </div>
            </div>
          )}
        </div>

        {/* Input Webhook URL */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-3 mb-3.5 shadow-2xs">
          <label
            htmlFor="sheetsWebhookUrlInput"
            className="block text-xs font-bold text-slate-800 mb-1"
          >
            URL Web App Google Sheets (Apps Script)
          </label>
          <input
            id="sheetsWebhookUrlInput"
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://script.google.com/macros/s/.../exec"
            className="w-full h-11 px-3 py-2 text-[12px] border-[1.5px] border-slate-300 rounded-xl bg-white text-slate-900 outline-none focus:border-[#0f766e] focus:ring-3 focus:ring-[#14b8a6]/25 mb-2.5 transition-all"
          />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSaveSheetsUrl(urlInput)}
              className="flex-1 min-h-[38px] rounded-xl bg-[#f0fdfa] border border-[#ccfbf1] text-[#0f766e] text-xs font-bold px-2.5 py-1.5 cursor-pointer hover:bg-teal-50 transition-colors"
            >
              💾 Simpan URL Sheets
            </button>
            <button
              type="button"
              onClick={() => {
                setUrlInput(DEFAULT_GOOGLE_SHEET_WEB_APP_URL);
                onResetSheetsUrl();
              }}
              className="min-h-[38px] rounded-xl bg-white border border-slate-300 text-slate-700 text-xs font-bold px-3 py-1.5 cursor-pointer hover:bg-slate-100 transition-colors"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Tombol Unduh File Google Sheet .xlsx */}
        <div className="space-y-2 mb-3.5">
          <button
            type="button"
            onClick={handleExportExcel}
            className="w-full min-h-[46px] rounded-xl bg-[#0f766e] hover:bg-[#115e59] active:scale-[0.98] text-white text-xs font-bold px-3 py-2.5 flex items-center justify-center gap-2 cursor-pointer shadow-[0_4px_12px_rgba(15,118,110,0.25)] transition-all"
          >
            <Download className="w-4 h-4" />
            <span>📊 Unduh File Google Sheet (.xlsx 4 Tab)</span>
          </button>

          <div className="flex items-center gap-2">
            <a
              href="/Format_Google_Sheet_Siap_Operasi.xlsx"
              download="Format_Google_Sheet_Siap_Operasi.xlsx"
              className="flex-1 min-h-[38px] rounded-xl bg-white border border-[#ccfbf1] text-[#0f766e] text-xs font-bold px-2 py-1.5 flex items-center justify-center gap-1.5 hover:bg-teal-50 no-underline cursor-pointer transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Unduh Template (.xlsx)</span>
            </a>
            <button
              type="button"
              onClick={handleExportCsv}
              className="min-h-[38px] rounded-xl bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold px-3 py-1.5 cursor-pointer hover:bg-slate-200 transition-colors"
            >
              CSV
            </button>
            <button
              type="button"
              onClick={onRequestClearAll}
              disabled={sessions.length === 0}
              className="min-h-[38px] rounded-xl bg-rose-50 border border-rose-200 text-[#e11d48] text-xs font-bold px-3 py-1.5 cursor-pointer hover:bg-rose-100 disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
            >
              Hapus Semua
            </button>
          </div>
        </div>

        <div className="text-[13px] font-bold text-slate-900 mb-2">
          Total Pasien: <span className="text-[#0f766e] font-extrabold tabular-nums">{sessions.length}</span>
        </div>

        <div className="max-h-[260px] overflow-y-auto mb-3.5 space-y-2">
          {sessions.length === 0 ? (
            <div className="text-xs text-slate-400 text-center py-5">
              Belum ada data responden tersimpan.
            </div>
          ) : (
            sessions.map((s) => {
              const pre = s.pre ? Number(s.pre.anxiety) : null;
              const post = s.post ? Number(s.post.anxiety) : null;
              const diff = pre !== null && post !== null ? post - pre : null;
              const done = countCompletedDomains(s.checklist);

              return (
                <div
                  key={s.id}
                  className="bg-white border border-slate-200/90 p-3 rounded-xl text-[12.5px] flex items-center justify-between gap-2 shadow-2xs"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1.5 font-bold flex-wrap">
                      <span className="text-slate-900 font-mono">
                        {s.code || '-'} ({s.group || '-'}
                        {s.age ? `, ${s.age} th` : ''}, {s.gender || '-'})
                      </span>
                      <span className="text-[#0f766e] text-xs tabular-nums">
                        Cemas: pre {pre === null ? '-' : pre} | post{' '}
                        {post === null ? '-' : post} | selisih {diff === null ? '-' : diff}
                      </span>
                    </div>
                    <div className="text-slate-500 mt-0.5 text-xs">
                      {s.surgery || '-'} • {s.education || '-'} • Domain:{' '}
                      {s.group === 'Kontrol' ? '-' : `${done}/6`}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {(s.pre || s.post) && (
                      <button
                        type="button"
                        onClick={() => handleResend(s)}
                        disabled={resendingId === s.id}
                        title="Kirim ulang ke Google Sheets"
                        className="w-8 h-8 rounded-lg bg-[#f0fdfa] border border-[#ccfbf1] text-[#0f766e] flex items-center justify-center hover:bg-teal-50 cursor-pointer disabled:opacity-50 transition-colors"
                      >
                        <RefreshCw
                          className={`w-3.5 h-3.5 ${resendingId === s.id ? 'animate-spin' : ''}`}
                        />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onDeleteSession(s.id)}
                      title="Hapus Data"
                      className="w-8 h-8 rounded-lg bg-rose-50 border border-rose-200 text-[#e11d48] flex items-center justify-center hover:bg-rose-100 cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[46px] bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-bold px-3.5 py-2.5 rounded-xl cursor-pointer transition-colors"
        >
          Tutup
        </button>
      </div>
    </div>
  );
};
