/**
 * Skrip Google Apps Script untuk Aplikasi "Siap Operasi"
 * Mendukung pemisahan otomatis kelompok Intervensi & Kontrol ke Sheet terpisah
 * Dilengkapi pencegahan data ganda berdasarkan Kode Responden dan Tahap.
 */
export const GOOGLE_APPS_SCRIPT_CODE = `/**
 * ============================================================================
 * PENERIMA DATA OTOMATIS & REKAP TERPISAH "SIAP OPERASI"
 * (Diadaptasi untuk Riset Pra-Bedah Anestesi - Dawod et al., 2024)
 * ============================================================================
 * 
 * FITUR UTAMA:
 * 1. Pemisahan Otomatis Sheet Data Mentah:
 *    - Data_Intervensi  : Menyimpan seluruh jawaban responden Intervensi
 *    - Data_Kontrol     : Menyimpan seluruh jawaban responden Kontrol
 * 2. Pemisahan Otomatis Sheet Rekap SPSS (1 Baris per Responden):
 *    - Rekap_Intervensi : Rekap per responden Intervensi (Pre, Post, Selisih, Domain)
 *    - Rekap_Kontrol    : Rekap per responden Kontrol (Pre, Post, Selisih)
 * 3. Perlindungan Anti Data Ganda:
 *    - Menolak pengiriman dengan Kode Responden dan Tahap yang sama (tidak bertumpuk).
 * 4. Menu Spreadsheet Otomatis:
 *    - Muncul menu "📊 Siap Operasi" di baris menu Google Sheets untuk sinkronisasi ulang.
 * 
 * CARA PEMASANGAN DI GOOGLE SHEETS:
 * 1. Buka Google Sheets baru di browser (bisa ketik: sheets.new).
 * 2. Beri judul spreadsheet Anda, misal: "Data Riset Siap Operasi".
 * 3. Klik menu: Extensions (Ekstensi) > Apps Script.
 * 4. Hapus seluruh tulisan yang ada, lalu TEMPELKAN seluruh kode ini.
 * 5. Klik ikon Simpan (💾).
 * 6. Klik tombol "Deploy" (Terapkan) di kanan atas > "New deployment" (Penerapan baru).
 * 7. Pilih tipe: "Web app" (Aplikasi web).
 * 8. Atur:
 *    - Description : Penerima Data Siap Operasi
 *    - Execute as  : Me (akun email Anda)
 *    - Who has access : Anyone (Siapa saja, agar responden dapat mengirim tanpa login Google)
 * 9. Klik "Deploy", izinkan akses akun (Authorize access > Advanced > Go to Untitled (unsafe) > Allow).
 * 10. Salin "Web app URL" (berakhiran /exec) dan simpan ke menu Rekap Data di aplikasi Siap Operasi!
 */

var SHEET_DATA_INTERVENSI = 'Data_Intervensi';
var SHEET_DATA_KONTROL    = 'Data_Kontrol';
var SHEET_REKAP_INTERVENSI = 'Rekap_Intervensi';
var SHEET_REKAP_KONTROL    = 'Rekap_Kontrol';

var HEADERS_DATA = [
  'Waktu Server', 'ID Sesi', 'Kode Responden', 'Kelompok', 'Tahap',
  'Usia', 'Jenis Kelamin', 'Pendidikan', 'Tindakan Operasi',
  'Domain Selesai (/6)', 'Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6',
  'Skor Kecemasan', 'Skor Informasi', 'Waktu Perangkat (WIB)'
];

var HEADERS_REKAP_I = [
  'Kode Responden', 'Kelompok', 'Usia', 'Jenis Kelamin', 'Pendidikan',
  'Tindakan Operasi', 'Domain Selesai (/6)', 'Pre Kecemasan', 'Post Kecemasan',
  'Selisih Kecemasan (Post - Pre)', 'Pre Informasi', 'Post Informasi',
  'Status Kelengkapan', 'Waktu Terakhir (WIB)'
];

var HEADERS_REKAP_K = [
  'Kode Responden', 'Kelompok', 'Usia', 'Jenis Kelamin', 'Pendidikan',
  'Tindakan Operasi', 'Pre Kecemasan', 'Post Kecemasan',
  'Selisih Kecemasan (Post - Pre)', 'Pre Informasi', 'Post Informasi',
  'Status Kelengkapan', 'Waktu Terakhir (WIB)'
];

function responJson(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function getRegisteredRespondentCodes(ss) {
  var codes = {};
  [SHEET_DATA_INTERVENSI, SHEET_DATA_KONTROL].forEach(function(sheetName) {
    var sh = ss.getSheetByName(sheetName);
    if (!sh || sh.getLastRow() < 2) return;
    var values = sh.getRange(2, 3, sh.getLastRow() - 1, 1).getValues();
    for (var i = 0; i < values.length; i++) {
      var code = String(values[i][0] || '').trim().toUpperCase();
      if (/^[IK]-\\d{3}$/.test(code)) {
        codes[code] = true;
      }
    }
  });
  return Object.keys(codes).sort();
}

function doGet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  return responJson({
    status: 'ok',
    pesan: 'Web App Penerima Data Siap Operasi aktif dan siap menerima data.',
    submittedCodes: getRegisteredRespondentCodes(ss)
  });
}

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('📊 Siap Operasi')
    .addItem('🔄 Perbarui Semua Rekap (Intervensi & Kontrol)', 'perbaruiSemuaRekap')
    .addItem('🎨 Rapikan Format & Warna Header', 'rapikanSemuaSheet')
    .addToUi();
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    // Kunci maksimal 25 detik agar tidak ada tabrakan data saat bersamaan
    lock.waitLock(25000);
    
    if (!e || !e.postData || !e.postData.contents) {
      return responJson({ status: 'ditolak', alasan: 'Data kosong' });
    }

    var d = JSON.parse(e.postData.contents);

    // 1. Validasi Kode & Kelompok
    var kode = String(d.kode || '').trim().toUpperCase();
    if (!/^[IK]-\d{3}$/.test(kode)) {
      return responJson({ status: 'ditolak', alasan: 'Format kode responden harus I-001 atau K-001' });
    }

    var kelompok = String(d.kelompok || '').trim();
    if (kelompok !== 'Intervensi' && kelompok !== 'Kontrol') {
      return responJson({ status: 'ditolak', alasan: 'Kelompok harus Intervensi atau Kontrol' });
    }

    if ((kelompok === 'Intervensi' && !kode.startsWith('I-')) ||
        (kelompok === 'Kontrol' && !kode.startsWith('K-'))) {
      return responJson({ status: 'ditolak', alasan: 'Kode ' + kode + ' tidak cocok dengan kelompok ' + kelompok });
    }

    var tahap = String(d.tahap || '').trim();
    if (tahap !== 'Pretest' && tahap !== 'Posttest') {
      return responJson({ status: 'ditolak', alasan: 'Tahap harus Pretest atau Posttest' });
    }

    // 2. Validasi & Hitung Ulang Skor Jawaban (Server-Side Validation)
    var q = [];
    for (var i = 1; i <= 6; i++) {
      var v = Number(d['q' + i]);
      if (!(v >= 1 && v <= 5) || Math.floor(v) !== v) {
        return responJson({ status: 'ditolak', alasan: 'Jawaban Q' + i + ' harus antara 1 sampai 5' });
      }
      q.push(v);
    }
    // Skor kecemasan: Q1 + Q2 + Q4 + Q5 (rentang 4 - 20)
    var skorCemas = q[0] + q[1] + q[3] + q[4];
    // Skor kebutuhan informasi: Q3 + Q6 (rentang 2 - 10)
    var skorInfo = q[2] + q[5];

    var ss = SpreadsheetApp.getActiveSpreadsheet();

    // 3. Tentukan Sheet Data Berdasarkan Kelompok
    var namaSheetData = (kelompok === 'Intervensi') ? SHEET_DATA_INTERVENSI : SHEET_DATA_KONTROL;
    var shData = ss.getSheetByName(namaSheetData) || ss.insertSheet(namaSheetData);

    if (shData.getLastRow() === 0) {
      shData.appendRow(HEADERS_DATA);
      shData.setFrozenRows(1);
      formatHeader(shData, kelompok === 'Intervensi' ? '#0d9488' : '#1e293b');
    }

    // 4. CEK DUPLIKASI KETAT: Kode Responden + Tahap yang sama TIDAK BOLEH masuk lagi!
    var lastRowData = shData.getLastRow();
    if (lastRowData > 1) {
      // Baca kolom Kode (kolom 3) dan Tahap (kolom 5)
      var range = shData.getRange(2, 3, lastRowData - 1, 3).getValues();
      for (var r = 0; r < range.length; r++) {
        var existingKode = String(range[r][0]).trim().toUpperCase();
        var existingTahap = String(range[r][2]).trim();
        if (existingKode === kode && existingTahap === tahap) {
          // Data ganda terdeteksi, tolak penambahan baris baru
          return responJson({
            status: 'duplikat',
            pesan: 'Data responden ' + kode + ' untuk tahap ' + tahap + ' sudah ada di sheet ' + namaSheetData + '. Penambahan data ganda dicegah.'
          });
        }
      }
    }

    // 5. Tambahkan baris baru ke Sheet Data Mentah yang sesuai
    var domainSelesai = (kelompok === 'Intervensi') ? (d.domainSelesai !== undefined && d.domainSelesai !== '' ? d.domainSelesai : '') : '-';
    shData.appendRow([
      new Date(),
      d.idSesi || '',
      kode,
      kelompok,
      tahap,
      d.usia || '',
      d.jenisKelamin || '',
      d.pendidikan || '',
      d.tindakanOperasi || '',
      domainSelesai,
      q[0], q[1], q[2], q[3], q[4], q[5],
      skorCemas,
      skorInfo,
      d.waktu || ''
    ]);

    // 6. Otomatis perbarui Sheet Rekap yang bersangkutan secara Real-Time
    updateRekapResponden(ss, kelompok, {
      kode: kode,
      kelompok: kelompok,
      usia: d.usia || '',
      gender: d.jenisKelamin || '',
      pendidikan: d.pendidikan || '',
      operasi: d.tindakanOperasi || '',
      domain: domainSelesai,
      tahap: tahap,
      skorCemas: skorCemas,
      skorInfo: skorInfo
    });

    return responJson({
      status: 'ok',
      pesan: 'Data ' + kode + ' (' + tahap + ') berhasil disimpan ke ' + namaSheetData + ' dan rekap diperbarui.'
    });

  } catch (err) {
    return responJson({ status: 'error', pesan: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

/**
 * Memperbarui atau menambahkan responden ke Sheet Rekap (1 baris per responden unik)
 */
function updateRekapResponden(ss, kelompok, item) {
  var isIntervensi = (kelompok === 'Intervensi');
  var namaSheetRekap = isIntervensi ? SHEET_REKAP_INTERVENSI : SHEET_REKAP_KONTROL;
  var headers = isIntervensi ? HEADERS_REKAP_I : HEADERS_REKAP_K;
  var shRekap = ss.getSheetByName(namaSheetRekap) || ss.insertSheet(namaSheetRekap);

  if (shRekap.getLastRow() === 0) {
    shRekap.appendRow(headers);
    shRekap.setFrozenRows(1);
    formatHeader(shRekap, isIntervensi ? '#00629b' : '#334155');
  }

  var lastRow = shRekap.getLastRow();
  var targetRow = -1;

  if (lastRow > 1) {
    var kodes = shRekap.getRange(2, 1, lastRow - 1, 1).getValues();
    for (var i = 0; i < kodes.length; i++) {
      if (String(kodes[i][0]).trim().toUpperCase() === item.kode) {
        targetRow = i + 2;
        break;
      }
    }
  }

  var sekarang = new Date();

  if (targetRow === -1) {
    // Responden baru: tambahkan baris baru
    if (isIntervensi) {
      var preC = (item.tahap === 'Pretest') ? item.skorCemas : '';
      var postC = (item.tahap === 'Posttest') ? item.skorCemas : '';
      var preI = (item.tahap === 'Pretest') ? item.skorInfo : '';
      var postI = (item.tahap === 'Posttest') ? item.skorInfo : '';
      var selisih = (preC !== '' && postC !== '') ? (postC - preC) : '';
      var status = (preC !== '' && postC !== '') ? 'Lengkap (Pre & Post)' : (preC !== '' ? 'Menunggu Posttest' : 'Hanya Posttest');

      shRekap.appendRow([
        item.kode, item.kelompok, item.usia, item.gender, item.pendidikan,
        item.operasi, item.domain, preC, postC, selisih, preI, postI,
        status, sekarang
      ]);
    } else {
      var preC = (item.tahap === 'Pretest') ? item.skorCemas : '';
      var postC = (item.tahap === 'Posttest') ? item.skorCemas : '';
      var preI = (item.tahap === 'Pretest') ? item.skorInfo : '';
      var postI = (item.tahap === 'Posttest') ? item.skorInfo : '';
      var selisih = (preC !== '' && postC !== '') ? (postC - preC) : '';
      var status = (preC !== '' && postC !== '') ? 'Lengkap (Pre & Post)' : (preC !== '' ? 'Menunggu Posttest' : 'Hanya Posttest');

      shRekap.appendRow([
        item.kode, item.kelompok, item.usia, item.gender, item.pendidikan,
        item.operasi, preC, postC, selisih, preI, postI,
        status, sekarang
      ]);
    }
  } else {
    // Responden sudah ada: perbarui nilai tahap ini serta demografi terbaru tanpa membuat baris baru
    if (isIntervensi) {
      // Kolom: 1:Kode, 2:Kelompok, 3:Usia, 4:JK, 5:Pend, 6:Operasi, 7:Domain, 8:PreC, 9:PostC, 10:Selisih, 11:PreI, 12:PostI, 13:Status, 14:Waktu
      var rowVals = shRekap.getRange(targetRow, 1, 1, 14).getValues()[0];
      var usia = item.usia !== '' ? item.usia : rowVals[2];
      var gender = item.gender !== '' ? item.gender : rowVals[3];
      var pendidikan = item.pendidikan !== '' ? item.pendidikan : rowVals[4];
      var operasi = item.operasi !== '' ? item.operasi : rowVals[5];
      var preC = rowVals[7];
      var postC = rowVals[8];
      var preI = rowVals[10];
      var postI = rowVals[11];
      var domain = rowVals[6];

      if (item.tahap === 'Pretest') {
        preC = item.skorCemas;
        preI = item.skorInfo;
      } else if (item.tahap === 'Posttest') {
        postC = item.skorCemas;
        postI = item.skorInfo;
        if (item.domain !== '' && item.domain !== undefined) domain = item.domain;
      }

      var selisih = (preC !== '' && postC !== '' && preC !== null && postC !== null) ? (Number(postC) - Number(preC)) : '';
      var status = (preC !== '' && postC !== '' && preC !== null && postC !== null) ? 'Lengkap (Pre & Post)' : (preC !== '' ? 'Menunggu Posttest' : 'Hanya Posttest');

      shRekap.getRange(targetRow, 3, 1, 12).setValues([[
        usia, gender, pendidikan, operasi, domain, preC, postC, selisih, preI, postI, status, sekarang
      ]]);
    } else {
      // Kontrol kolom: 1:Kode, 2:Kelompok, 3:Usia, 4:JK, 5:Pend, 6:Operasi, 7:PreC, 8:PostC, 9:Selisih, 10:PreI, 11:PostI, 12:Status, 13:Waktu
      var rowVals = shRekap.getRange(targetRow, 1, 1, 13).getValues()[0];
      var usia = item.usia !== '' ? item.usia : rowVals[2];
      var gender = item.gender !== '' ? item.gender : rowVals[3];
      var pendidikan = item.pendidikan !== '' ? item.pendidikan : rowVals[4];
      var operasi = item.operasi !== '' ? item.operasi : rowVals[5];
      var preC = rowVals[6];
      var postC = rowVals[7];
      var preI = rowVals[9];
      var postI = rowVals[10];

      if (item.tahap === 'Pretest') {
        preC = item.skorCemas;
        preI = item.skorInfo;
      } else if (item.tahap === 'Posttest') {
        postC = item.skorCemas;
        postI = item.skorInfo;
      }

      var selisih = (preC !== '' && postC !== '' && preC !== null && postC !== null) ? (Number(postC) - Number(preC)) : '';
      var status = (preC !== '' && postC !== '' && preC !== null && postC !== null) ? 'Lengkap (Pre & Post)' : (preC !== '' ? 'Menunggu Posttest' : 'Hanya Posttest');

      shRekap.getRange(targetRow, 3, 1, 11).setValues([[
        usia, gender, pendidikan, operasi, preC, postC, selisih, preI, postI, status, sekarang
      ]]);
    }
  }
}

/**
 * Membangun ulang seluruh Sheet Rekap_Intervensi dan Rekap_Kontrol dari Sheet Data
 */
function perbaruiSemuaRekap() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  // 1. Rekap Intervensi
  rekapSatuKelompok(ss, SHEET_DATA_INTERVENSI, SHEET_REKAP_INTERVENSI, HEADERS_REKAP_I, true);

  // 2. Rekap Kontrol
  rekapSatuKelompok(ss, SHEET_DATA_KONTROL, SHEET_REKAP_KONTROL, HEADERS_REKAP_K, false);

  SpreadsheetApp.getActiveSpreadsheet().toast('Rekap Intervensi dan Kontrol berhasil diperbarui!', 'Siap Operasi', 4);
}

function rekapSatuKelompok(ss, namaData, namaRekap, headers, isIntervensi) {
  var shData = ss.getSheetByName(namaData);
  if (!shData || shData.getLastRow() < 2) return;

  var rows = shData.getRange(2, 1, shData.getLastRow() - 1, HEADERS_DATA.length).getValues();
  var peta = {};

  rows.forEach(function(r) {
    var kode = String(r[2]).trim().toUpperCase();
    if (!kode) return;

    if (!peta[kode]) {
      peta[kode] = {
        kode: kode,
        kelompok: r[3],
        usia: r[5],
        gender: r[6],
        pendidikan: r[7],
        operasi: r[8],
        domain: isIntervensi ? r[9] : '',
        preC: '',
        postC: '',
        preI: '',
        postI: '',
        waktuTerakhir: r[0]
      };
    }

    var obj = peta[kode];
    if (r[5] !== '') obj.usia = r[5];
    if (r[6] !== '') obj.gender = r[6];
    if (r[7] !== '') obj.pendidikan = r[7];
    if (r[8] !== '') obj.operasi = r[8];

    var tahap = r[4];
    if (tahap === 'Pretest') {
      obj.preC = r[16];
      obj.preI = r[17];
    } else if (tahap === 'Posttest') {
      obj.postC = r[16];
      obj.postI = r[17];
      if (isIntervensi && r[9] !== '') obj.domain = r[9];
    }
    obj.waktuTerakhir = r[0];
  });

  var out = [headers];
  var kodes = Object.keys(peta).sort();

  kodes.forEach(function(k) {
    var o = peta[k];
    var selisih = (o.preC !== '' && o.postC !== '' && o.preC !== null && o.postC !== null)
      ? (Number(o.postC) - Number(o.preC)) : '';
    var status = (o.preC !== '' && o.postC !== '' && o.preC !== null && o.postC !== null)
      ? 'Lengkap (Pre & Post)' : (o.preC !== '' ? 'Menunggu Posttest' : 'Hanya Posttest');

    if (isIntervensi) {
      out.push([
        o.kode, o.kelompok, o.usia, o.gender, o.pendidikan, o.operasi,
        o.domain, o.preC, o.postC, selisih, o.preI, o.postI,
        status, o.waktuTerakhir
      ]);
    } else {
      out.push([
        o.kode, o.kelompok, o.usia, o.gender, o.pendidikan, o.operasi,
        o.preC, o.postC, selisih, o.preI, o.postI,
        status, o.waktuTerakhir
      ]);
    }
  });

  var shRekap = ss.getSheetByName(namaRekap) || ss.insertSheet(namaRekap);
  shRekap.clearContents();
  shRekap.getRange(1, 1, out.length, out[0].length).setValues(out);
  shRekap.setFrozenRows(1);
  formatHeader(shRekap, isIntervensi ? '#00629b' : '#334155');
}

function formatHeader(sheet, bgColor) {
  try {
    var range = sheet.getRange(1, 1, 1, sheet.getLastColumn());
    range.setBackground(bgColor);
    range.setFontColor('#ffffff');
    range.setFontWeight('bold');
    range.setHorizontalAlignment('center');
    sheet.autoResizeColumns(1, sheet.getLastColumn());
  } catch (e) {}
}

function rapikanSemuaSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheets = ss.getSheets();
  sheets.forEach(function(sh) {
    if (sh.getLastRow() > 0 && sh.getLastColumn() > 0) {
      sh.autoResizeColumns(1, sh.getLastColumn());
    }
  });
  ss.toast('Tampilan sheet berhasil dirapikan.', 'Siap Operasi', 3);
}
`;
