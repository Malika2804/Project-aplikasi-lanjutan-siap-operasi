import React from 'react';
import { Activity, ArrowRight } from 'lucide-react';
import { PatientSession } from '../types/models';
import { formatAnxietyStatusSummary } from '../utils/apaisHelpers';

interface InfoHubScreenProps {
  session: PatientSession;
  onOpenResultSummary: () => void;
  onOpenQrModal: () => void;
  onOpenVideoSettings: () => void;
  onOpenResearchModal: () => void;
}

export const InfoHubScreen: React.FC<InfoHubScreenProps> = ({
  session,
  onOpenResultSummary,
  onOpenQrModal,
  onOpenVideoSettings,
  onOpenResearchModal,
}) => {
  const statusLine = formatAnxietyStatusSummary(session);

  return (
    <section>
      {/* Halodoc-Style Medical Hero Card (Clean, Full-Color Natural Photo) */}
      <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden mb-3.5 shadow-[0_2px_12px_rgba(0,0,0,0.05)]">
        <div className="relative h-40 md:h-44 w-full overflow-hidden bg-slate-100">
          <img
            src="/assets/banner_infohub_support.jpg"
            alt="Pusat Informasi & Bantuan Tim Anestesiologi"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
        </div>
        <div className="p-4 bg-gradient-to-b from-white to-[#f0f9ff]/50 border-t border-slate-100">
          <div className="text-xs font-bold text-[#00629b] mb-1">
            Pusat Informasi &amp; Bantuan
          </div>
          <h2 className="text-lg font-black text-slate-900 leading-snug">
            Informasi &amp; Kontak Tim Anestesiologi
          </h2>
          <p className="text-[calc(0.95rem*var(--font-scale,1))] text-slate-700 leading-relaxed mt-1">
            Lihat ringkasan kondisi kecemasan Anda, panduan puasa kamar operasi (ASA/ERAS), serta akses bantuan tim anestesi.
          </p>
        </div>
      </div>

      {/* Patient Pre & Post Anxiety Summary Card */}
      <button
        type="button"
        onClick={onOpenResultSummary}
        className="w-full bg-gradient-to-br from-[#f0fdfa] via-white to-[#eff6ff] border border-teal-300/90 hover:border-teal-500 rounded-2xl p-4 md:p-5 mb-4 shadow-sm flex items-center justify-between gap-3 text-left cursor-pointer transition-all active:scale-[0.99]"
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-xs font-bold text-[#0d9488] mb-1">
            <Activity className="w-4 h-4 shrink-0" />
            <span>Hasil Pengukuran Pribadi Anda</span>
          </div>
          <div className="text-base md:text-lg font-black text-slate-950 leading-snug">
            Kesimpulan Kondisi Kecemasan (Pre &amp; Post)
          </div>
          <div className="text-xs font-extrabold text-[#00629b] mt-1 tabular-nums">
            {statusLine}
          </div>
          <p className="text-[calc(0.9rem*var(--font-scale,1))] text-slate-700 leading-relaxed mt-1.5">
            Ketuk untuk melihat kategori kecemasan, kebutuhan informasi, dan perbandingan sebelum vs sesudah edukasi.
          </p>
        </div>
        <span className="w-10 h-10 rounded-full bg-gradient-to-r from-[#00629b] to-[#0d9488] text-white flex items-center justify-center shrink-0 shadow-xs">
          <ArrowRight className="w-5 h-5" />
        </span>
      </button>

      {/* QR Code Akses Card */}
      <button
        type="button"
        onClick={onOpenQrModal}
        className="w-full bg-gradient-to-r from-teal-50 via-teal-50/60 to-emerald-50 border border-teal-200/90 hover:border-teal-400 rounded-2xl p-4 md:p-5 mb-4 shadow-sm flex items-center justify-between gap-3 text-left cursor-pointer transition-all"
      >
        <div>
          <div className="text-base md:text-lg font-black text-[#0d9488] leading-snug flex items-center gap-2">
            <span className="text-lg">📱</span>
            <span>QR Code Akses Cepat (Netlify)</span>
          </div>
          <div className="text-xs md:text-sm text-teal-900/90 leading-relaxed mt-1 font-medium">
            Pindai kamera ponsel responden untuk membuka kuesioner langsung di perangkat pasien
          </div>
        </div>
        <span className="w-9 h-9 rounded-full bg-teal-600 text-white flex items-center justify-center font-black text-base shrink-0 shadow-xs">
          ➔
        </span>
      </button>

      {/* Video Settings Card */}
      <button
        type="button"
        onClick={onOpenVideoSettings}
        className="w-full bg-gradient-to-r from-rose-50 via-rose-50/60 to-orange-50 border border-rose-200/90 hover:border-rose-400 rounded-2xl p-4 md:p-5 mb-4 shadow-sm flex items-center justify-between gap-3 text-left cursor-pointer transition-all"
      >
        <div>
          <div className="text-base md:text-lg font-black text-[#e11d48] leading-snug flex items-center gap-2">
            <span className="text-lg">▶️</span>
            <span>Atur Link Video YouTube Relaksasi</span>
          </div>
          <div className="text-xs md:text-sm text-rose-900/90 leading-relaxed mt-1 font-medium">
            🔒 Ubah URL video YouTube relaksasi napas dalam (Khusus Petugas)
          </div>
        </div>
        <span className="w-9 h-9 rounded-full bg-rose-600 text-white flex items-center justify-center font-black text-base shrink-0 shadow-xs">
          ➔
        </span>
      </button>

      {/* Aturan Puasa ASA Card */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 md:p-5 mb-4 shadow-sm">
        <div className="text-base md:text-lg font-black text-slate-900 mb-3 flex items-center gap-2">
          <span className="text-lg">🍽️</span>
          <span>Aturan Puasa Pre-Operasi (Standar ASA / ERAS)</span>
        </div>
        <div className="text-sm leading-relaxed space-y-2.5">
          <div className="bg-amber-50/80 border border-amber-200/80 rounded-xl p-3.5 text-amber-950">
            <div className="flex items-center justify-between gap-1 mb-1">
              <strong className="font-black text-sm md:text-base text-amber-950">Makanan Berat &amp; Berlemak</strong>
              <span className="text-xs font-black bg-amber-200 text-amber-950 px-2.5 py-0.5 rounded-full">
                Minimal 8 Jam
              </span>
            </div>
            <span className="text-xs md:text-sm text-amber-900">Nasi, daging, santan, &amp; gorengan harus distop minimal 8 jam sebelum jadwal induksi anestesi.</span>
          </div>

          <div className="bg-sky-50/80 border border-sky-200/80 rounded-xl p-3.5 text-sky-950">
            <div className="flex items-center justify-between gap-1 mb-1">
              <strong className="font-black text-sm md:text-base text-sky-950">Makanan Ringan &amp; Susu</strong>
              <span className="text-xs font-black bg-sky-200 text-sky-950 px-2.5 py-0.5 rounded-full">
                Minimal 6 Jam
              </span>
            </div>
            <span className="text-xs md:text-sm text-sky-900">Roti tawar, biskuit tanpa isi, atau susu formula distop minimal 6 jam sebelum operasi.</span>
          </div>

          <div className="bg-emerald-50/80 border border-emerald-200/80 rounded-xl p-3.5 text-emerald-950">
            <div className="flex items-center justify-between gap-1 mb-1">
              <strong className="font-black text-sm md:text-base text-emerald-950">Air Putih Jernih</strong>
              <span className="text-xs font-black bg-emerald-200 text-emerald-950 px-2.5 py-0.5 rounded-full">
                Hingga 2 Jam
              </span>
            </div>
            <span className="text-xs md:text-sm text-emerald-900">Air putih matang tanpa gula/ampas boleh dikonsumsi maksimal hingga 2 jam sebelum operasi.</span>
          </div>
        </div>
      </div>

      {/* Kontak Darurat Ruang Perawatan */}
      <div className="bg-white border border-rose-300 rounded-2xl p-4 md:p-5 mb-4 shadow-sm">
        <div className="text-base md:text-lg font-black text-slate-900 mb-2 flex items-center gap-2">
          <span className="text-lg text-rose-600">🚨</span>
          <span>Kontak Darurat Ruang Perawatan</span>
        </div>
        <div className="text-xs md:text-sm text-slate-700 leading-relaxed mb-3">
          Jika pasien mengalami keluhan cemas berlebih, nyeri akut, atau mual mendadak sebelum operasi:
        </div>
        <div className="bg-gradient-to-r from-rose-50 to-red-50 border border-rose-200 p-3.5 rounded-xl text-sm flex items-center justify-between flex-wrap gap-2.5">
          <span className="text-slate-800 font-extrabold">Pos Perawat (Nurse Station):</span>
          <span className="text-white font-black bg-[#e11d48] px-3.5 py-1.5 rounded-xl shadow-xs text-sm">
            Ext. 119 / Tekan Bel Pasien
          </span>
        </div>
      </div>

      {/* Rekap Data Riset Card */}
      <button
        type="button"
        onClick={onOpenResearchModal}
        className="w-full bg-gradient-to-r from-indigo-50 via-indigo-50/60 to-blue-50 border border-indigo-200/90 hover:border-indigo-400 rounded-2xl p-4 md:p-5 mb-4 shadow-sm flex items-center justify-between gap-3 text-left cursor-pointer transition-all"
      >
        <div>
          <div className="text-base md:text-lg font-black text-[#4f46e5] leading-snug flex items-center gap-2">
            <span className="text-lg">📊</span>
            <span>Rekap Data Riset APAIS &amp; Google Sheets</span>
          </div>
          <div className="text-xs md:text-sm text-indigo-900/90 leading-relaxed mt-1 font-medium">
            🔒 Lihat skor responden, sinkronisasi Google Sheets, &amp; ekspor CSV (Khusus Petugas)
          </div>
        </div>
        <span className="w-9 h-9 rounded-full bg-[#4f46e5] text-white flex items-center justify-center font-black text-base shrink-0 shadow-xs">
          ➔
        </span>
      </button>
    </section>
  );
};
