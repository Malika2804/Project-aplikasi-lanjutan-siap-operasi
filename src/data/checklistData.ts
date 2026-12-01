import { ApaisQuestionItem, ChecklistDomain } from '../types/models';

export const STAFF_ACCESS_PASSWORD = '042804';
export const STAFF_PASSWORD_SHA256 =
  'fbd0c96ccf10e1d7c0b874141f66ef1dbf908ba99626fac9003bce02872d461e';

export const DEFAULT_GOOGLE_SHEET_WEB_APP_URL =
  import.meta.env.VITE_DEFAULT_SHEETS_WEBHOOK_URL ||
  'https://script.google.com/macros/s/AKfycbwj1XRtc6JcNw4jzAWMDQtsET5jGXyWIEZl2eH9lWunBuyzJLpfcsDH8QF1uP0kAgAwsA/exec';

export const DEFAULT_NETLIFY_QR_URL =
  'https://resplendent-zuccutto-9a64ae.netlify.app';

export const DEFAULT_RELAXATION_VIDEO_URL =
  'https://youtu.be/vqt0foAuhBk?si=2sdLjxhaaeu081aA';

export const SURGERY_QUICK_CHIPS: { label: string; value: string }[] = [
  { label: '+ Apendiktomi', value: 'Apendiktomi' },
  { label: '+ ORIF Fraktur', value: 'ORIF Fraktur' },
  { label: '+ Laparoskopi', value: 'Laparoskopi' },
];

export const GENDER_OPTIONS = ['Perempuan', 'Laki-laki'] as const;

export const EDUCATION_OPTIONS = [
  'SD',
  'SMP',
  'SMA/sederajat',
  'Perguruan tinggi',
] as const;

export const APAIS_LIKERT_OPTIONS: { value: number; shortLabel: string }[] = [
  { value: 1, shortLabel: 'Sama sekali' },
  { value: 2, shortLabel: 'Tidak terlalu' },
  { value: 3, shortLabel: 'Sedikit' },
  { value: 4, shortLabel: 'Agak' },
  { value: 5, shortLabel: 'Sangat' },
];

export const APAIS_QUESTIONS: ApaisQuestionItem[] = [
  {
    number: 1,
    question: '1. Saya takut dibius (Anestesi)',
    isInfoNeed: false,
  },
  {
    number: 2,
    question: '2. Saya terus-menerus memikirkan tentang pembiusan',
    isInfoNeed: false,
  },
  {
    number: 3,
    question: '3. Saya ingin tahu sebanyak mungkin tentang pembiusan',
    isInfoNeed: true,
  },
  {
    number: 4,
    question: '4. Saya takut dioperasi (Pembedahan)',
    isInfoNeed: false,
  },
  {
    number: 5,
    question: '5. Saya terus memikirkan tentang operasi',
    isInfoNeed: false,
  },
  {
    number: 6,
    question: '6. Saya ingin tahu sebanyak mungkin tentang operasi',
    isInfoNeed: true,
  },
];

export const CHECKLIST_DOMAINS: ChecklistDomain[] = [
  {
    key: 'procedure',
    badge: 'Domain 1: Prosedur Pembedahan',
    title: 'Alur Prosedur Operasi',
    description:
      'Memahami urutan kegiatan sejak masuk ruang operasi hingga bangun kembali akan membantu pikiran jauh lebih tenang. Selama tindakan berlangsung, dokter spesialis anestesi dan perawat anestesi selalu mendampingi Anda setiap detik.',
    image: '/assets/domain_procedure_flow.jpg',
    imageAlt: 'Dokter dan perawat anestesi mendampingi pasien pra-operasi dengan alat pantau tekanan darah dan oksigen jari',
    imageCaption: 'Tim anestesi mendampingi pasien sejak ruang penerimaan, pemasangan monitor tanpa nyeri, hingga ruang pemulihan.',
    stepBoxes: [
      {
        title: '1. Alur Tahapan Anda di Kamar Operasi:',
        bullets: [
          {
            boldPrefix: 'Ruang Penerimaan (Sign-In):',
            text: 'Perawat mencocokkan gelang identitas, rencana lokasi operasi, riwayat alergi obat, serta memastikan waktu puasa Anda sudah aman.',
          },
          {
            boldPrefix: 'Pemasangan Alat Pantau:',
            text: 'Di ruang operasi yang sejuk, petugas memasang manset tensi di lengan, stiker rekam jantung di dada, dan penjepit sensor oksigen di ujung jari (sama sekali tidak terasa sakit).',
          },
          {
            boldPrefix: 'Pemberian Obat Bius:',
            text: 'Dokter anestesi mulai memberikan obat bius sesuai kondisi medis Anda hingga Anda benar-benar bebas nyeri sebelum operasi dimulai.',
          },
          {
            boldPrefix: 'Ruang Pemulihan (Recovery Room):',
            text: 'Seusai tindakan, Anda dipantau ketat selama 1 sampai 2 jam hingga kesadaran, napas, dan tekanan darah stabil sebelum kembali ke kamar rawat.',
          },
        ],
      },
    ],
    reassurance:
      'ℹ️ Pesan Tenang: Anda boleh bertanya kepada dokter atau perawat kapan saja tentang tahapan yang belum jelas.',
  },
  {
    key: 'risk',
    badge: 'Domain 2: Risiko & Komplikasi',
    title: 'Mengenal Risiko Pembedahan & Pembiusan',
    description:
      'Setiap tindakan pembedahan dan pembiusan memiliki kemungkinan risiko. Mengetahuinya membantu Anda ikut menjaga keselamatan diri. Tim medis telah menilai kondisi Anda dan mengambil langkah pencegahan sebelum tindakan.',
    image: '/assets/domain_risk_safety.jpg',
    imageAlt: 'Dokter dan perawat berdiskusi mengenai keselamatan tindakan dan pemantauan kondisi bersama pasien dan keluarga',
    imageCaption: 'Komunikasi terbuka dengan dokter dan pemantauan ketat membantu mencegah risiko selama tindakan.',
    stepBoxes: [
      {
        title: '1. Risiko yang Dapat Menyertai Pembedahan:',
        bullets: [
          {
            boldPrefix: 'Perdarahan:',
            text: 'Tim bedah memantau dan mengendalikan perdarahan selama dan setelah operasi. Perban yang merembes darah perlu segera dilaporkan.',
          },
          {
            boldPrefix: 'Infeksi Luka:',
            text: 'Dicegah dengan kebersihan, antiseptik, dan bila perlu antibiotik. Laporkan bila luka makin merah, bengkak, nyeri bertambah, keluar cairan, atau muncul demam.',
          },
          {
            boldPrefix: 'Nyeri Pascaoperasi:',
            text: 'Dapat dikendalikan dengan obat penahan nyeri dan teknik relaksasi koping.',
          },
          {
            boldPrefix: 'Hasil Operasi:',
            text: 'Pemulihan setiap orang berbeda. Tanyakan kepada dokter bedah tentang perkiraan hasil dan waktu pemulihan Anda.',
          },
        ],
      },
      {
        title: '2. Risiko yang Berkaitan dengan Pembiusan:',
        bullets: [
          {
            boldPrefix: 'Mual, Muntah, dan Tenggorokan Tidak Nyaman:',
            text: 'Cukup sering terjadi, bersifat sementara, dan dapat diobati.',
          },
          {
            boldPrefix: 'Perubahan Tekanan Darah atau Pernapasan:',
            text: 'Dipantau tanpa henti oleh tim anestesi dan segera ditangani bila terjadi.',
          },
          {
            boldPrefix: 'Reaksi Alergi terhadap Obat:',
            text: 'Sampaikan semua riwayat alergi Anda agar obat yang dipakai aman.',
          },
          {
            boldPrefix: 'Komplikasi Serius:',
            text: 'Sangat jarang terjadi, terutama bila penyakit penyerta terkontrol dan petunjuk persiapan dipatuhi.',
          },
        ],
      },
      {
        title: '3. Peran Anda dalam Menjaga Keselamatan:',
        bullets: [
          {
            text: 'Sampaikan riwayat penyakit, alergi, obat rutin, serta kebiasaan merokok atau konsumsi alkohol kepada dokter dan perawat.',
          },
          {
            text: 'Patuhi aturan puasa dan petunjuk persiapan (lihat Domain 4).',
          },
          {
            text: 'Tanyakan hal yang belum jelas sebelum menandatangani persetujuan tindakan (informed consent).',
          },
        ],
      },
    ],
    reassurance:
      'ℹ️ Pesan Penting: Bertanya tentang risiko adalah hak Anda. Catat pertanyaan Anda dan sampaikan kepada dokter atau perawat sebelum menandatangani persetujuan tindakan.',
  },
  {
    key: 'anesthesia',
    badge: 'Domain 3: Informasi Anestesi',
    title: 'Jenis & Cara Kerja Pembiusan',
    description:
      'Pembiusan dilakukan dan diawasi oleh dokter spesialis anestesi bersama perawat anestesi. Jenis pembiusan dipilih sesuai kondisi kesehatan dan jenis operasi Anda.',
    image: '/assets/domain_anesthesia_types.jpg',
    imageAlt: 'Dokter anestesi menyesuaikan masker oksigen lembut kepada pasien yang tenang dengan monitor vital stabil',
    imageCaption: 'Obat bius diberikan secara terkendali sementara tekanan darah, detak jantung, dan napas dipantau terus-menerus.',
    stepBoxes: [
      {
        title: '1. Jenis Pembiusan yang Perlu Dipahami:',
        bullets: [
          {
            boldPrefix: 'Bius Umum (Bius Tidur):',
            text: 'Obat diberikan lewat selang infus atau masker oksigen sehingga Anda tertidur pulas dalam hitungan detik. Selama operasi berlangsung, Anda diharapkan tidak merasakan nyeri dan tidak mengingat jalannya tindakan.',
          },
          {
            boldPrefix: 'Bius Regional / Spinal (Setengah Badan):',
            text: 'Suntikan halus di punggung bawah membuat saraf perut hingga kaki kebas total dari rasa sakit, sementara Anda tetap bernapas lega dan rileks.',
          },
        ],
      },
      {
        title: '2. Pemantauan Selama Pembiusan:',
        bullets: [
          {
            text: 'Tekanan darah, detak jantung, kadar oksigen, dan pernapasan Anda dipantau terus-menerus selama tindakan.',
          },
          {
            text: 'Dosis obat bius disesuaikan dengan kondisi tubuh Anda dari waktu ke waktu.',
          },
        ],
      },
    ],
    reassurance:
      'ℹ️ Pesan Tenang: Dokter spesialis anestesi menentukan jenis dan dosis pembiusan yang paling aman untuk Anda, dan tim anestesi mendampingi Anda selama tindakan berlangsung. Kejadian terbangun di tengah operasi sangat jarang terjadi.',
  },
  {
    key: 'prep',
    badge: 'Domain 4: Persiapan Pra-Bedah',
    title: 'Persiapan Fisik & Aturan Puasa Aman',
    description:
      'Persiapan tubuh dan kepatuhan jadwal puasa sebelum operasi sangat penting untuk melindungi paru-paru Anda saat pembiusan serta menjaga kesterilan area pembedahan.',
    image: '/assets/domain_prep_fasting.jpg',
    imageAlt: 'Air putih jernih, baju khusus operasi yang bersih, serta baki penyimpanan kacamata dan jam tangan sebelum operasi',
    imageCaption: 'Ikuti aturan puasa aman, kenakan baju bersih khusus operasi, serta lepas perhiasan, kacamata, dan gigi palsu.',
    stepBoxes: [
      {
        title: '1. Mengapa Harus Puasa & Berapa Lama?',
        intro:
          'Saat obat bius bekerja, otot lambung dan refleks menelan ikut rileks. Jika lambung masih terisi makanan, isi lambung dapat naik ke kerongkongan dan masuk ke paru-paru (aspirasi). Patuhi batas waktu berikut:',
        bullets: [
          {
            boldPrefix: 'Makanan Berat / Berlemak (Stop 8 Jam):',
            text: 'Hentikan nasi, lauk bersantan, gorengan, atau daging minimal 8 jam sebelum jadwal bius karena paling lambat dicerna lambung.',
          },
          {
            boldPrefix: 'Makanan Ringan / Susu (Stop 6 Jam):',
            text: 'Hentikan roti tawar, biskuit, bubur halus, atau susu (selain ASI) minimal 6 jam sebelum tindakan.',
          },
          {
            boldPrefix: 'Air Putih Jernih (Hingga 2 Jam Sebelum Bius):',
            text: 'Air putih bening (tanpa gula/susu) masih boleh diminum secukupnya hingga 2 jam sebelum operasi agar tenggorokan tidak kering, kecuali ada instruksi khusus dokter.',
          },
        ],
      },
      {
        title: '2. Kebersihan Tubuh, Aksesoris & Obat Rutin:',
        bullets: [
          {
            boldPrefix: 'Mandi & Gaun Khusus Operasi:',
            text: 'Mandi bersih untuk mengurangi kuman kulit, lalu ganti seluruh pakaian (termasuk pakaian dalam) menggunakan baju steril rumah sakit.',
          },
          {
            boldPrefix: 'Lepas Logam & Gigi Palsu:',
            text: 'Lepaskan cincin, kalung, anting, jam tangan, kacamata, lensa kontak, serta gigi palsu lepasan agar jalan napas tetap aman.',
          },
          {
            boldPrefix: 'Bersihkan Cat Kuku & Riasan:',
            text: 'Hapus kuteks dan lipstik tebal karena tim medis perlu melihat warna alami kuku/bibir serta membaca kadar oksigen darah lewat sensor jari.',
          },
          {
            boldPrefix: 'Obat Rutin Harian:',
            text: 'Sampaikan kepada dokter atau perawat bila Anda rutin minum obat tensi, jantung, gula (diabetes), atau pengencer darah. Obat tertentu tetap perlu diminum dengan seteguk air putih sesuai arahan dokter.',
          },
        ],
      },
    ],
    reassurance:
      'ℹ️ Penting Demi Keselamatan: Bila tidak sengaja terminum atau termakan sesuatu mendekati jam operasi, segera jujur memberi tahu perawat agar jadwal bius disesuaikan dengan aman.',
  },
  {
    key: 'postop',
    badge: 'Domain 5: Perawatan Pascaoperasi',
    title: 'Perawatan Pascaoperasi: Sensasi Wajar & Tanda Bahaya',
    description:
      'Ketika efek obat bius mulai berkurang di ruang pemulihan, tubuh dapat merasakan beberapa sensasi sementara. Mengetahui mana reaksi yang wajar akan mencegah rasa panik saat baru terbangun.',
    image: '/assets/domain_postop_recovery.jpg',
    imageAlt: 'Perawat memakaikan selimut hangat pada pasien di ruang pemulihan dengan pengaman tempat tidur dan tombol panggil perawat',
    imageCaption: 'Di ruang pemulihan tersedia selimut hangat bila menggigil, pengaman ranjang, serta bel panggil perawat.',
    stepBoxes: [
      {
        title: '1. Sensasi Sementara yang Wajar & Cara Mengatasinya:',
        bullets: [
          {
            boldPrefix: 'Mengantuk Berat & Pusing Ringan:',
            text: 'Sisa obat bius membuat kepala terasa berat seperti baru bangun tidur lelap. Tetap berbaring tenang, jangan langsung duduk mendadak, dan pastikan pagar pengaman tempat tidur terpasang.',
          },
          {
            boldPrefix: 'Rasa Dingin / Menggigil (Shivering):',
            text: 'Suhu kamar operasi yang sejuk dan respons obat bius sering memicu rasa menggigil tanpa demam. Perawat akan segera memasangkan selimut penghangat khusus hingga tubuh nyaman.',
          },
          {
            boldPrefix: 'Mual atau Ingin Muntah (PONV):',
            text: 'Jika perut terasa mual, miringkan kepala ke samping, tarik napas perlahan lewat hidung, dan beritahu perawat agar segera diberikan obat antimual melalui selang infus.',
          },
          {
            boldPrefix: 'Tenggorokan Kering / Sedikit Serak:',
            text: 'Wajar terjadi sementara setelah pemasangan alat bantu napas pada bius umum dan berangsur membaik dalam 1 sampai 2 hari setelah diizinkan minum bertahap.',
          },
          {
            boldPrefix: 'Kebas / Kesemutan Berkurang (Pasca Bius Spinal):',
            text: 'Kedua kaki akan terasa berat selama 2 sampai 4 jam pertama. Gerakkan jari kaki perlahan saat rasa kebas mulai berkurang sesuai arahan perawat.',
          },
        ],
      },
      {
        title: '2. Kapan Harus Segera Menekan Bel Perawat?',
        bullets: [
          {
            boldPrefix: 'Tanda Lapor Segera:',
            text: 'Segera panggil perawat bila muncul sesak napas, jantung berdebar kencang, muntah berulang, pusing berputar hebat, atau balutan perban operasi tampak merembes darah segar.',
          },
        ],
      },
      {
        title: '3. Perawatan Setelah Kembali ke Kamar Rawat:',
        bullets: [
          {
            boldPrefix: 'Bergerak Bertahap (Mobilisasi):',
            text: 'Ikuti arahan perawat untuk miring kanan-kiri, lalu duduk dan berdiri. Bergerak sedini yang diizinkan membantu pemulihan dan mencegah komplikasi.',
          },
          {
            boldPrefix: 'Makan dan Minum:',
            text: 'Mulailah secara bertahap setelah diizinkan dokter atau perawat.',
          },
          {
            boldPrefix: 'Merawat Luka:',
            text: 'Jaga balutan tetap kering dan bersih, jangan dibuka atau digaruk sendiri.',
          },
          {
            boldPrefix: 'Obat dan Kontrol:',
            text: 'Minum obat sesuai jadwal dan datang pada jadwal kontrol yang diberikan.',
          },
        ],
      },
    ],
    reassurance:
      'ℹ️ Tip Keselamatan Pasien: Jangan turun dari tempat tidur atau berjalan ke kamar mandi sendirian pada 6 sampai 12 jam pertama setelah operasi. Selalu minta pendampingan perawat atau keluarga.',
  },
  {
    key: 'pain',
    badge: 'Domain 6: Nyeri & Koping',
    title: 'Manajemen Nyeri & Teknik Koping',
    description:
      'Rasa nyeri setelah operasi dapat dikendalikan secara efektif melalui kombinasi obat antinyeri terjadwal dari tim medis dan teknik koping mandiri untuk menenangkan saraf.',
    image: '/assets/domain_pain_coping.jpg',
    imageAlt: 'Perawat memperlihatkan kartu skala nyeri 0 sampai 10 kepada pasien yang didampingi keluarga dengan hangat',
    imageCaption: 'Sampaikan skala nyeri Anda (0–10) kepada perawat serta libatkan dukungan keluarga agar tetap tenang.',
    stepBoxes: [
      {
        title: '1. Pemahaman & Pengendalian Nyeri Pascaoperasi:',
        bullets: [
          {
            boldPrefix: 'Obat Antinyeri Terjadwal:',
            text: 'Tim medis menyiapkan obat pereda nyeri yang diberikan melalui infus atau suntikan secara teratur agar rasa sakit terkontrol.',
          },
          {
            boldPrefix: 'Laporkan Skala Nyeri (0 sampai 10):',
            text: 'Jangan menahan nyeri sendirian. Sebutkan angka nyeri Anda (0 = tidak nyeri hingga 10 = sangat nyeri tak tertahankan) kepada perawat agar dosis dapat disesuaikan.',
          },
          {
            boldPrefix: 'Posisi Tubuh yang Nyaman:',
            text: 'Rilekskan tubuh di tempat tidur. Bila luka operasi berada di perut atau dada, sangga lembut area tersebut dengan bantal kecil saat bergerak atau batuk.',
          },
        ],
      },
      {
        title: '2. Teknik Koping untuk Menenangkan Diri:',
        bullets: [
          {
            boldPrefix: 'Alihkan Perhatian:',
            text: 'Berbincang dengan keluarga, mendengarkan lantunan musik/murottal yang menenangkan, atau berdoa sesuai keyakinan Anda.',
          },
          {
            boldPrefix: 'Ungkapkan Kekhawatiran:',
            text: 'Sampaikan rasa takut atau cemas secara terbuka kepada perawat atau dokter agar dapat dibantu penanganannya.',
          },
          {
            boldPrefix: 'Dukungan Keluarga:',
            text: 'Libatkan keluarga pendamping untuk memberikan rasa aman, menenangkan pikiran, dan mendampingi pemulihan Anda.',
          },
        ],
      },
    ],
    reassurance:
      'ℹ️ Catatan Penting: Latihan relaksasi napas dalam (pola 4-2-6 detik) dan video peraga mandiri dapat diakses kapan saja pada menu Fitur Tambahan Relaksasi di bawah.',
  },
];
