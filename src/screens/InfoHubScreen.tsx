import React from 'react';

interface InfoHubScreenProps {
  onOpenQrModal: () => void;
  onOpenVideoSettings: () => void;
  onOpenResearchModal: () => void;
}

export const InfoHubScreen: React.FC<InfoHubScreenProps> = ({
  onOpenQrModal,
  onOpenVideoSettings,
  onOpenResearchModal,
}) => {
  return (
    <section>
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 text-white rounded-2xl p-4 mb-3 shadow-sm">
        <div className="text-[10.5px] font-bold uppercase tracking-wide text-teal-200 flex items-center justify-between mb-1">
          <span>Pusat Informasi &amp; Bantuan</span>
          <span>ℹ</span>
        </div>
        <h2 className="text-base font-extrabold leading-snug mb-1">
          Informasi &amp; Kontak Tim Medis
        </h2>
        <p className="text-xs opacity-95 leading-relaxed">
          QR akses cepat browser, panduan puasa kamar operasi, dan kontak perawat.
        </p>
      </div>

      <button
        type="button"
        onClick={onOpenQrModal}
        className="w-full bg-[#f0fdfa] border border-teal-200 hover:bg-teal-100/60 rounded-2xl p-3.5 mb-3 shadow-2xs flex items-center justify-between gap-3 text-left cursor-pointer transition-colors"
      >
        <div>
          <div className="text-[13.5px] font-bold text-[#0f766e] leading-snug">
            📱 QR Code Akses Cepat (Netlify)
          </div>
          <div className="text-[11.5px] text-slate-700 leading-snug mt-0.5">
            Scan kamera HP pasien untuk membuka aplikasi langsung
          </div>
        </div>
        <span className="text-xl text-[#0d9488] font-bold shrink-0">➔</span>
      </button>

      <button
        type="button"
        onClick={onOpenVideoSettings}
        className="w-full bg-white border border-slate-200 hover:bg-slate-50 rounded-2xl p-3.5 mb-3 shadow-2xs flex items-center justify-between gap-3 text-left cursor-pointer transition-colors"
      >
        <div>
          <div className="text-[13.5px] font-bold text-slate-800 leading-snug">
            Atur Link Video YouTube Sendiri
          </div>
          <div className="text-[11.5px] text-slate-600 leading-snug mt-0.5">
            🔒 Ubah URL YouTube Relaksasi Napas Dalam (Khusus Petugas)
          </div>
        </div>
        <span className="text-xl text-[#00629b] font-bold shrink-0">➔</span>
      </button>

      <div className="bg-white border border-slate-200 rounded-2xl p-3.5 mb-3 shadow-2xs">
        <div className="text-[13.5px] font-bold text-slate-800 mb-2">
          🍽️ Aturan Puasa Pre-Operasi (ASA / ERAS)
        </div>
        <div className="text-[12.5px] text-slate-700 leading-relaxed space-y-1">
          <div>• Makanan Berat / Lemak: Stop 8 Jam sebelum operasi.</div>
          <div>• Makanan Ringan / Susu: Stop 6 Jam sebelum operasi.</div>
          <div>• Air Putih Jernih: Maksimal 2 Jam sebelum bius.</div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-3.5 mb-3 shadow-2xs">
        <div className="text-[13.5px] font-bold text-slate-800 mb-2">
          🚨 Kontak Darurat Ruang Perawatan
        </div>
        <div className="text-[12.5px] text-slate-700 leading-relaxed mb-2.5">
          Jika mengalami keluhan nyeri hebat atau mual mendadak:
        </div>
        <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl text-[13px] flex items-center justify-between flex-wrap gap-1.5">
          <span className="text-slate-800">Pos Perawat (Nurse Station):</span>
          <strong className="text-[#00629b]">Ext. 119 / Bel Pasien</strong>
        </div>
      </div>

      <button
        type="button"
        onClick={onOpenResearchModal}
        className="w-full bg-white border border-slate-200 hover:bg-slate-50 rounded-2xl p-3.5 mb-3 shadow-2xs flex items-center justify-between gap-3 text-left cursor-pointer transition-colors"
      >
        <div>
          <div className="text-[13.5px] font-bold text-slate-800 leading-snug">
            Rekap Data Riset APAIS &amp; Ekspor CSV
          </div>
          <div className="text-[11.5px] text-slate-600 leading-snug mt-0.5">
            🔒 Lihat skor APAIS &amp; ekspor CSV (Khusus Petugas)
          </div>
        </div>
        <span className="text-xl text-[#0d9488] font-bold shrink-0">➔</span>
      </button>
    </section>
  );
};
