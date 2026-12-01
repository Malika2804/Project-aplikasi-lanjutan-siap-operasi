import * as XLSX from 'xlsx';
import {
  ApaisMeasurement,
  countCompletedDomains,
  EvaluationStage,
  PatientSession,
} from '../types/models';
import { getActiveSheetsWebAppUrl, isValidSheetsWebAppUrl } from './storageService';

export function getWibRealtimeString(): string {
  const now = new Date();
  const options: Intl.DateTimeFormatOptions = {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  };
  return new Intl.DateTimeFormat('id-ID', options).format(now);
}

export interface SheetsAppsScriptPayload {
  idSesi: number;
  kode: string;
  kelompok: 'Intervensi' | 'Kontrol';
  tahap: 'Pretest' | 'Posttest';
  usia: string;
  jenisKelamin: string;
  pendidikan: string;
  tindakanOperasi: string;
  domainSelesai: number | '';
  q1: number;
  q2: number;
  q3: number;
  q4: number;
  q5: number;
  q6: number;
  skorKecemasan: number;
  skorInformasi: number;
  waktu: string;
}

export function buildAppsScriptPayload(
  session: PatientSession,
  stage: EvaluationStage,
  measure: ApaisMeasurement
): SheetsAppsScriptPayload {
  const doneCount = countCompletedDomains(session.checklist);
  return {
    idSesi: session.id,
    kode: session.code,
    kelompok: session.group,
    tahap: stage === 'pretest' ? 'Pretest' : 'Posttest',
    usia: session.age,
    jenisKelamin: session.gender,
    pendidikan: session.education,
    tindakanOperasi: session.surgery,
    domainSelesai: session.group === 'Kontrol' ? '' : doneCount,
    q1: measure.answers[0],
    q2: measure.answers[1],
    q3: measure.answers[2],
    q4: measure.answers[3],
    q5: measure.answers[4],
    q6: measure.answers[5],
    skorKecemasan: measure.anxiety,
    skorInformasi: measure.info,
    waktu: getWibRealtimeString(), // Waktu perangkat real-time sesuai WIB
  };
}

export async function sendStageToGoogleSheets(
  session: PatientSession,
  stage: EvaluationStage,
  measure: ApaisMeasurement
): Promise<{ status: 'local-only' | 'sent' | 'failed' | 'already-submitted'; message: string }> {
  const url = getActiveSheetsWebAppUrl();
  if (!isValidSheetsWebAppUrl(url)) {
    return {
      status: 'local-only',
      message: 'Data tersimpan di perangkat ini saja (alamat Google Sheets belum diatur).',
    };
  }

  const payload = buildAppsScriptPayload(session, stage, measure);

  try {
    await fetch(url, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
    });

    return {
      status: 'sent',
      message:
        'Data tersimpan di perangkat dan telah dikirim ke Google Sheets. Pengiriman tidak dapat dikonfirmasi otomatis (mode no-cors), silakan periksa spreadsheet.',
    };
  } catch {
    return {
      status: 'failed',
      message:
        'Data tersimpan di perangkat, tetapi pengiriman ke Google Sheets gagal. Petugas dapat mengekspor CSV atau mengirim ulang.',
    };
  }
}

export async function fetchSubmittedCodesFromGoogleSheets(): Promise<string[]> {
  const url = getActiveSheetsWebAppUrl();
  if (!isValidSheetsWebAppUrl(url)) return [];

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) return [];
    const data = (await res.json()) as { submittedCodes?: unknown };
    if (!Array.isArray(data?.submittedCodes)) return [];

    return data.submittedCodes
      .map((item) => String(item || '').trim().toUpperCase())
      .filter((code) => /^[IK]-\d{3}$/.test(code));
  } catch {
    return [];
  }
}

export async function resendSessionStagesToGoogleSheets(
  session: PatientSession
): Promise<{ ok: boolean; message: string }> {
  const url = getActiveSheetsWebAppUrl();
  if (!isValidSheetsWebAppUrl(url)) {
    return {
      ok: false,
      message: 'Alamat URL Web App Google Sheets belum valid.',
    };
  }

  let sentCount = 0;
  try {
    if (session.pre) {
      await fetch(url, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(buildAppsScriptPayload(session, 'pretest', session.pre)),
      });
      sentCount++;
    }
    if (session.post) {
      await fetch(url, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(buildAppsScriptPayload(session, 'posttest', session.post)),
      });
      sentCount++;
    }
    if (sentCount === 0) {
      return { ok: false, message: 'Belum ada data Pretest/Posttest pada sesi ini.' };
    }
    return {
      ok: true,
      message: `Data ${session.code} dikirim ulang ke Google Sheets (duplikat diabaikan otomatis oleh server).`,
    };
  } catch {
    return {
      ok: false,
      message: `Gagal mengirim ulang data ${session.code}. Periksa koneksi internet.`,
    };
  }
}

function csvCell(v: unknown): string {
  const str = v === null || v === undefined ? '' : String(v);
  return `"${str.replace(/"/g, '""').replace(/[\r\n]+/g, ' ')}"`;
}

function sortSessionsByCode(sessions: PatientSession[]): PatientSession[] {
  return [...sessions].sort((a, b) =>
    a.code.localeCompare(b.code, 'id', { numeric: true, sensitivity: 'base' })
  );
}

function parseNumericAge(rawAge: string): number | string {
  const n = parseInt(String(rawAge || '').trim(), 10);
  return Number.isFinite(n) && n > 0 ? n : String(rawAge || '').trim();
}

function getCompletionStatusLabel(session: PatientSession): string {
  if (session.pre && session.post) return 'Lengkap (Pre & Post)';
  if (session.pre) return 'Menunggu Posttest';
  if (session.post) return 'Hanya Posttest';
  return 'Belum Ada Data';
}

export function exportSessionsToCsv(sessions: PatientSession[]): boolean {
  if (sessions.length === 0) return false;

  const sortedSessions = sortSessionsByCode(sessions);

  const headers = [
    'ID Sesi',
    'Kode',
    'Kelompok',
    'Usia',
    'Jenis Kelamin',
    'Pendidikan',
    'Tindakan Operasi',
    'Domain Selesai (dari 6)',
    'Pre Q1',
    'Pre Q2',
    'Pre Q3',
    'Pre Q4',
    'Pre Q5',
    'Pre Q6',
    'Pre Skor Kecemasan',
    'Pre Skor Informasi',
    'Post Q1',
    'Post Q2',
    'Post Q3',
    'Post Q4',
    'Post Q5',
    'Post Q6',
    'Post Skor Kecemasan',
    'Post Skor Informasi',
    'Selisih Kecemasan (Post - Pre)',
    'Waktu Pretest',
    'Waktu Posttest',
  ];

  const rows = sortedSessions.map((s) => {
    const pre = s.pre;
    const post = s.post;
    const pa = pre ? pre.answers : [];
    const qa = post ? post.answers : [];
    const done = s.group === 'Kontrol' ? '' : countCompletedDomains(s.checklist);
    const diff = pre && post ? post.anxiety - pre.anxiety : '';

    return [
      s.id,
      s.code,
      s.group,
      parseNumericAge(s.age),
      s.gender,
      s.education,
      s.surgery,
      done,
      pa[0] ?? '',
      pa[1] ?? '',
      pa[2] ?? '',
      pa[3] ?? '',
      pa[4] ?? '',
      pa[5] ?? '',
      pre ? pre.anxiety : '',
      pre ? pre.info : '',
      qa[0] ?? '',
      qa[1] ?? '',
      qa[2] ?? '',
      qa[3] ?? '',
      qa[4] ?? '',
      qa[5] ?? '',
      post ? post.anxiety : '',
      post ? post.info : '',
      diff,
      pre ? pre.time : '',
      post ? post.time : '',
    ].map(csvCell);
  });

  const csvLines = [headers.map(csvCell).join(','), ...rows.map((r) => r.join(','))].join('\n');
  const fileName = `Rekap_APAIS_SiapOperasi_${Date.now()}.csv`;

  const blob = new Blob(['\uFEFF' + csvLines], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  return true;
}

export function exportSessionsToExcel(sessions: PatientSession[]): boolean {
  try {
    const wb = XLSX.utils.book_new();

    const headersData = [
      'Waktu Server',
      'ID Sesi',
      'Kode Responden',
      'Kelompok',
      'Tahap',
      'Usia',
      'Jenis Kelamin',
      'Pendidikan',
      'Tindakan Operasi',
      'Domain Selesai (/6)',
      'Q1',
      'Q2',
      'Q3',
      'Q4',
      'Q5',
      'Q6',
      'Skor Kecemasan',
      'Skor Informasi',
      'Waktu Perangkat (WIB)',
    ];

    const headersRekapI = [
      'Kode Responden',
      'Kelompok',
      'Usia',
      'Jenis Kelamin',
      'Pendidikan',
      'Tindakan Operasi',
      'Domain Selesai (/6)',
      'Pre Kecemasan',
      'Post Kecemasan',
      'Selisih Kecemasan (Post - Pre)',
      'Pre Informasi',
      'Post Informasi',
      'Status Kelengkapan',
      'Waktu Terakhir (WIB)',
    ];

    const headersRekapK = [
      'Kode Responden',
      'Kelompok',
      'Usia',
      'Jenis Kelamin',
      'Pendidikan',
      'Tindakan Operasi',
      'Pre Kecemasan',
      'Post Kecemasan',
      'Selisih Kecemasan (Post - Pre)',
      'Pre Informasi',
      'Post Informasi',
      'Status Kelengkapan',
      'Waktu Terakhir (WIB)',
    ];

    const sortedSessions = sortSessionsByCode(sessions);
    const activeUrl = getActiveSheetsWebAppUrl() || '(Belum diatur — Mode Simpan Perangkat)';

    // 1. Data_Intervensi
    const rowsDataI: (string | number)[][] = [headersData];
    sortedSessions
      .filter((s) => s.group === 'Intervensi')
      .forEach((s) => {
        const done = countCompletedDomains(s.checklist);
        const usia = parseNumericAge(s.age);
        if (s.pre) {
          rowsDataI.push([
            'Ekspor Perangkat',
            s.id,
            s.code,
            s.group,
            'Pretest',
            usia,
            s.gender,
            s.education,
            s.surgery,
            done,
            s.pre.answers[0],
            s.pre.answers[1],
            s.pre.answers[2],
            s.pre.answers[3],
            s.pre.answers[4],
            s.pre.answers[5],
            s.pre.anxiety,
            s.pre.info,
            s.pre.time,
          ]);
        }
        if (s.post) {
          rowsDataI.push([
            'Ekspor Perangkat',
            s.id,
            s.code,
            s.group,
            'Posttest',
            usia,
            s.gender,
            s.education,
            s.surgery,
            done,
            s.post.answers[0],
            s.post.answers[1],
            s.post.answers[2],
            s.post.answers[3],
            s.post.answers[4],
            s.post.answers[5],
            s.post.anxiety,
            s.post.info,
            s.post.time,
          ]);
        }
      });

    // 2. Data_Kontrol
    const rowsDataK: (string | number)[][] = [headersData];
    sortedSessions
      .filter((s) => s.group === 'Kontrol')
      .forEach((s) => {
        const usia = parseNumericAge(s.age);
        if (s.pre) {
          rowsDataK.push([
            'Ekspor Perangkat',
            s.id,
            s.code,
            s.group,
            'Pretest',
            usia,
            s.gender,
            s.education,
            s.surgery,
            '-',
            s.pre.answers[0],
            s.pre.answers[1],
            s.pre.answers[2],
            s.pre.answers[3],
            s.pre.answers[4],
            s.pre.answers[5],
            s.pre.anxiety,
            s.pre.info,
            s.pre.time,
          ]);
        }
        if (s.post) {
          rowsDataK.push([
            'Ekspor Perangkat',
            s.id,
            s.code,
            s.group,
            'Posttest',
            usia,
            s.gender,
            s.education,
            s.surgery,
            '-',
            s.post.answers[0],
            s.post.answers[1],
            s.post.answers[2],
            s.post.answers[3],
            s.post.answers[4],
            s.post.answers[5],
            s.post.anxiety,
            s.post.info,
            s.post.time,
          ]);
        }
      });

    // 3. Rekap_Intervensi (1 baris per responden unik)
    const rowsRekapI: (string | number)[][] = [headersRekapI];
    sortedSessions
      .filter((s) => s.group === 'Intervensi')
      .forEach((s) => {
        const done = countCompletedDomains(s.checklist);
        const preC = s.pre ? s.pre.anxiety : '';
        const postC = s.post ? s.post.anxiety : '';
        const preI = s.pre ? s.pre.info : '';
        const postI = s.post ? s.post.info : '';
        const diff = s.pre && s.post ? s.post.anxiety - s.pre.anxiety : '';
        const status = getCompletionStatusLabel(s);
        const waktu = s.post ? s.post.time : s.pre ? s.pre.time : '';
        rowsRekapI.push([
          s.code,
          s.group,
          parseNumericAge(s.age),
          s.gender,
          s.education,
          s.surgery,
          done,
          preC,
          postC,
          diff,
          preI,
          postI,
          status,
          waktu,
        ]);
      });

    // 4. Rekap_Kontrol (1 baris per responden unik)
    const rowsRekapK: (string | number)[][] = [headersRekapK];
    sortedSessions
      .filter((s) => s.group === 'Kontrol')
      .forEach((s) => {
        const preC = s.pre ? s.pre.anxiety : '';
        const postC = s.post ? s.post.anxiety : '';
        const preI = s.pre ? s.pre.info : '';
        const postI = s.post ? s.post.info : '';
        const diff = s.pre && s.post ? s.post.anxiety - s.pre.anxiety : '';
        const status = getCompletionStatusLabel(s);
        const waktu = s.post ? s.post.time : s.pre ? s.pre.time : '';
        rowsRekapK.push([
          s.code,
          s.group,
          parseNumericAge(s.age),
          s.gender,
          s.education,
          s.surgery,
          preC,
          postC,
          diff,
          preI,
          postI,
          status,
          waktu,
        ]);
      });

    // 5. Panduan Google Sheets
    const rowsPanduan: (string | number)[][] = [
      ['PANDUAN GOOGLE SHEETS APLIKASI SIAP OPERASI'],
      [''],
      ['File ini memisahkan data kelompok Intervensi dan Kontrol ke sheet/tab berbeda.'],
      ['Tab 1: Data_Intervensi', 'Data mentah kuesioner APAIS kelompok Intervensi (Pretest & Posttest, 6 domain, Skor Cemas & Info).'],
      ['Tab 2: Data_Kontrol', 'Data mentah kuesioner APAIS kelompok Kontrol (Pretest & Posttest).'],
      ['Tab 3: Rekap_Intervensi', 'Rekap 1 baris per responden kelompok Intervensi siap analisis SPSS.'],
      ['Tab 4: Rekap_Kontrol', 'Rekap 1 baris per responden kelompok Kontrol siap analisis SPSS.'],
      [''],
      ['Cara Upload ke Google Drive:', '1. Buka drive.google.com atau sheets.new'],
      ['', '2. Klik File > Buka (Open) > Upload, lalu pilih file .xlsx ini.'],
      ['', '3. File otomatis menjadi Google Spreadsheet dengan 4 tab siap pakai.'],
      [''],
      ['URL Web App Google Sheets Terhubung:', activeUrl],
    ];

    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rowsDataI), 'Data_Intervensi');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rowsDataK), 'Data_Kontrol');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rowsRekapI), 'Rekap_Intervensi');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rowsRekapK), 'Rekap_Kontrol');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rowsPanduan), 'Panduan');

    XLSX.writeFile(wb, `Google_Sheet_Siap_Operasi_${Date.now()}.xlsx`);
    return true;
  } catch {
    return false;
  }
}
