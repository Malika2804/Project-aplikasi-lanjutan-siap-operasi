# Siap Operasi — Edukasi & Checklist Pra-Bedah Anestesi

Aplikasi web berbasis **React + TypeScript + Vite + Tailwind CSS** untuk konseling edukasi pra-bedah keperawatan anestesiologi berbasis **6 Domain Checklist-Based Counseling** (diadaptasi dari Dawod et al., 2024) serta evaluasi kecemasan pra-operasi menggunakan **Kuesioner APAIS Versi Indonesia** (Amsterdam Preoperative Anxiety and Information Scale).

## Fitur Utama

- **Dua Mode Kelompok Riset (`Intervensi` & `Kontrol`)**:
  - Mode **Intervensi** (default): Registrasi responden (`I-001`, dst.) → Pretest APAIS → Edukasi 6 Domain Checklist Pra-Bedah → Posttest APAIS → Info Hub.
  - Mode **Kontrol** (`?mode=kontrol`): Registrasi responden (`K-001`, dst.) → Pretest APAIS → Edukasi standar perawat → Posttest APAIS.
- **6 Domain Checklist Edukasi Pra-Bedah**:
  1. Prosedur Pembedahan (Alur Prosedur Operasi)
  2. Risiko & Komplikasi (Pembedahan & Pembiusan)
  3. Informasi Anestesi (Jenis & Cara Kerja Pembiusan)
  4. Persiapan Pra-Bedah (Persiapan Fisik & Aturan Puasa Aman)
  5. Perawatan Pascaoperasi (Sensasi Wajar & Tanda Bahaya)
  6. Nyeri & Koping (Video Relaksasi Napas Dalam & Panduan Interaktif Pola 4-2-6)
- **Evaluasi APAIS Pretest & Posttest**:
  - Perhitungan otomatis Skor Kecemasan (item 1, 2, 4, 5; rentang 4–20) dan Skor Kebutuhan Informasi (item 3, 6; rentang 2–10).
- **Sinkronisasi Google Sheets & Ekspor CSV/SPSS**:
  - Pengiriman otomatis hasil Pretest dan Posttest ke Web App Google Apps Script.
  - Rekap data responden di perangkat dengan fitur kirim ulang dan ekspor CSV format lebar (`Rekap_APAIS_SiapOperasi_*.csv`) siap olah di SPSS/Excel.
- **QR Code Akses Cepat & Paket Siap Netlify**:
  - Generator QR Code standar ISO/IEC 18004 terintegrasi tautan Netlify untuk mode Intervensi dan Kontrol, unduh poster QR siap cetak (PNG), serta unduh bundel `.zip` siap unggah ke Netlify Drop.
- **Kontrol Ukuran Huruf Aksesibilitas**:
  - 4 tingkat skala huruf (`90%`, `100%`, `115%`, `130%`) untuk kenyamanan baca pasien lansia maupun dewasa.

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Aplikasi berjalan pada `http://0.0.0.0:3000`.

## Build Produksi

```bash
npm run build
```
