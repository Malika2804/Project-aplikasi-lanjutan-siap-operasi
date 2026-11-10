import React, { useEffect, useState } from 'react';
import { CloudUpload } from 'lucide-react';
import {
  EDUCATION_OPTIONS,
  GENDER_OPTIONS,
  SURGERY_QUICK_CHIPS,
} from '../data/checklistData';
import { AppMode, PatientSession } from '../types/models';

function normalizeRespondentCode(input: string, prefix: 'K' | 'I'): string {
  const clean = input.trim().toUpperCase();
  if (/^\d{1,3}$/.test(clean)) {
    return `${prefix}-${clean.padStart(3, '0')}`;
  }
  const matchNoHyphen = clean.match(/^([KI])(\d{1,3})$/);
  if (matchNoHyphen) {
    return `${prefix}-${matchNoHyphen[2].padStart(3, '0')}`;
  }
  const matchWithHyphen = clean.match(/^([KI])-(\d{1,3})$/);
  if (matchWithHyphen) {
    return `${prefix}-${matchWithHyphen[2].padStart(3, '0')}`;
  }
  return clean;
}

interface ProfileScreenProps {
  appMode: AppMode;
  session: PatientSession;
  allSessions: PatientSession[];
  onSaveProfile: (fields: {
    code: string;
    age: string;
    gender: string;
    education: string;
    surgery: string;
  }) => void;
  onRequestNewSession: () => void;
  onOpenResearchData?: () => void;
  onNotify: (type: 'success' | 'error' | 'info', text: string) => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  appMode,
  session,
  allSessions,
  onSaveProfile,
  onRequestNewSession,
  onOpenResearchData,
  onNotify,
}) => {
  const codePrefix = appMode === 'kontrol' ? 'K' : 'I';

  const [code, setCode] = useState(session.code);
  const [age, setAge] = useState(session.age);
  const [gender, setGender] = useState(session.gender);
  const [surgery, setSurgery] = useState(session.surgery);
  const [education, setEducation] = useState(session.education);

  useEffect(() => {
    setCode(session.code);
    setAge(session.age);
    setGender(session.gender);
    setSurgery(session.surgery);
    setEducation(session.education);
  }, [session.id, session.code, session.age, session.gender, session.surgery, session.education]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedCode = normalizeRespondentCode(code, codePrefix);
    setCode(normalizedCode);
    const re = new RegExp(`^${codePrefix}-\\d{3}$`);
    if (!re.test(normalizedCode)) {
      onNotify(
        'error',
        `Kode responden harus berformat ${codePrefix}-001, ${codePrefix}-002, dan seterusnya. Jangan memakai nama atau nomor rekam medis.`
      );
      return;
    }

    if (
      !session.pretestDone &&
      allSessions.some((s) => s.code === normalizedCode && s.id !== session.id)
    ) {
      onNotify(
        'error',
        `Kode ${normalizedCode} sudah dipakai di perangkat ini. Gunakan kode lain.`
      );
      return;
    }

    const parsedAge = parseInt(age, 10);
    if (!parsedAge || parsedAge < 18) {
      onNotify('error', 'Usia wajib diisi dan minimal 18 tahun sesuai kriteria inklusi.');
      return;
    }

    if (!gender) {
      onNotify('error', 'Mohon pilih jenis kelamin.');
      return;
    }

    const trimmedSurgery = surgery.trim();
    if (!trimmedSurgery) {
      onNotify('error', 'Mohon isi rencana tindakan operasi.');
      return;
    }

    if (!education) {
      onNotify('error', 'Mohon pilih pendidikan terakhir.');
      return;
    }

    onSaveProfile({
      code: normalizedCode,
      age: String(parsedAge),
      gender,
      education,
      surgery: trimmedSurgery,
    });
  };

  return (
    <section>
      <div className="bg-gradient-to-br from-[#00629b] to-[#0f766e] text-white rounded-2xl p-4 mb-3 shadow-sm">
        <div className="text-[10.5px] font-bold uppercase tracking-wide text-teal-200 flex items-center justify-between mb-1">
          <span>Tahap 1: Registrasi Pra-Bedah</span>
          <span>★</span>
        </div>
        <h2 className="text-base font-extrabold leading-snug mb-1">Data Responden</h2>
        <p className="text-xs opacity-95 leading-relaxed">
          Gunakan kode responden, bukan nama atau nomor rekam medis. Setelah ini dilanjutkan dengan
          pretest APAIS.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 mb-3"
      >
        <div className="mb-3">
          <label htmlFor="inputCode" className="block text-xs font-bold text-slate-800 mb-1.5">
            Kode Responden *
          </label>
          <input
            id="inputCode"
            type="text"
            value={code}
            disabled={session.pretestDone}
            onChange={(e) => setCode(e.target.value)}
            onBlur={() => {
              if (code.trim()) {
                setCode(normalizeRespondentCode(code, codePrefix));
              }
            }}
            placeholder={`Contoh: ${codePrefix}-001`}
            autoComplete="off"
            className="w-full px-3 py-2.5 text-base border-[1.5px] border-slate-300 rounded-xl bg-white text-slate-900 outline-none focus:border-[#00629b] disabled:bg-slate-100 disabled:text-slate-500 font-mono font-bold uppercase"
          />
          <div className="text-[11.5px] text-slate-600 leading-snug mt-1">
            Gunakan kode berformat <strong>{codePrefix}-001</strong>,{' '}
            <strong>{codePrefix}-002</strong>, dst. Jangan menuliskan nama atau nomor rekam medis.
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 mb-3">
          <div>
            <label htmlFor="inputAge" className="block text-xs font-bold text-slate-800 mb-1.5">
              Usia (Tahun) *
            </label>
            <input
              id="inputAge"
              type="number"
              min={18}
              max={120}
              value={age}
              onChange={(e) => setAge(e.target.value)}
              placeholder="Contoh: 62"
              className="w-full px-3 py-2.5 text-base border-[1.5px] border-slate-300 rounded-xl bg-white text-slate-900 outline-none focus:border-[#00629b]"
            />
          </div>

          <div>
            <label htmlFor="inputGender" className="block text-xs font-bold text-slate-800 mb-1.5">
              Jenis Kelamin *
            </label>
            <select
              id="inputGender"
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="w-full px-3 py-2.5 text-base border-[1.5px] border-slate-300 rounded-xl bg-white text-slate-900 outline-none focus:border-[#00629b]"
            >
              <option value="">Pilih...</option>
              {GENDER_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mb-3">
          <label htmlFor="inputSurgery" className="block text-xs font-bold text-slate-800 mb-1.5">
            Rencana Tindakan Operasi *
          </label>
          <input
            id="inputSurgery"
            type="text"
            value={surgery}
            onChange={(e) => setSurgery(e.target.value)}
            placeholder="Contoh: Seksio Sesarea (SC)"
            className="w-full px-3 py-2.5 text-base border-[1.5px] border-slate-300 rounded-xl bg-white text-slate-900 outline-none focus:border-[#00629b]"
          />
          <div className="flex flex-wrap gap-1.5 mt-2">
            {SURGERY_QUICK_CHIPS.map((chip) => (
              <button
                key={chip.value}
                type="button"
                onClick={() => setSurgery(chip.value)}
                className="bg-white border border-slate-300 hover:border-[#00629b] text-slate-800 text-[11.5px] font-semibold px-2.5 py-1.5 rounded-lg cursor-pointer transition-colors"
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-3">
          <label
            htmlFor="inputEducation"
            className="block text-xs font-bold text-slate-800 mb-1.5"
          >
            Pendidikan Terakhir *
          </label>
          <select
            id="inputEducation"
            value={education}
            onChange={(e) => setEducation(e.target.value)}
            className="w-full px-3 py-2.5 text-base border-[1.5px] border-slate-300 rounded-xl bg-white text-slate-900 outline-none focus:border-[#00629b]"
          >
            <option value="">Pilih...</option>
            {EDUCATION_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          className="w-full min-h-[44px] bg-[#00629b] hover:bg-[#004c7a] text-white text-sm font-bold px-3.5 py-2.5 rounded-xl flex items-center justify-center gap-2 shadow-sm cursor-pointer mt-2.5"
        >
          <span>
            {session.pretestDone ? 'Simpan & Lanjutkan' : 'Simpan & Lanjut ke Pretest'}
          </span>
          <span>➔</span>
        </button>

        {session.profileDone && (
          <button
            type="button"
            onClick={onRequestNewSession}
            className="w-full min-h-[40px] bg-[#f0fdfa] border-[1.5px] border-teal-300 hover:bg-teal-100 text-[#0f766e] text-[12.5px] font-bold px-3 py-2 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer mt-2"
          >
            <span>🔄</span>
            <span>Mulai Sesi Pasien Baru</span>
          </button>
        )}
      </form>

      {/* Akses Khusus Petugas Riset (selalu tersedia di kelompok Kontrol & Intervensi) */}
      {onOpenResearchData && (
        <div className="mt-3 pt-2 text-center">
          <button
            type="button"
            onClick={onOpenResearchData}
            className="inline-flex items-center justify-center gap-1.5 text-xs font-bold text-[#00629b] hover:text-[#004c7a] bg-slate-50 hover:bg-slate-100 border border-slate-300 rounded-xl px-4 py-2 cursor-pointer shadow-2xs"
          >
            <CloudUpload className="w-3.5 h-3.5 text-[#0d9488]" />
            <span>🔒 Buka Rekap Data Riset &amp; Google Sheets</span>
          </button>
        </div>
      )}
    </section>
  );
};
