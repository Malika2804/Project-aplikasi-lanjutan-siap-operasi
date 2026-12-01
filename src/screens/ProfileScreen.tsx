import React, { useEffect, useMemo, useState } from 'react';
import { Activity, AlertTriangle, CloudUpload } from 'lucide-react';
import {
  EDUCATION_OPTIONS,
  GENDER_OPTIONS,
  SURGERY_QUICK_CHIPS,
} from '../data/checklistData';
import { ProfileDraftFields } from '../services/storageService';
import { AppMode, PatientSession } from '../types/models';

function normalizeRespondentCode(input: string, prefix: 'K' | 'I'): string {
  const clean = input.trim().toUpperCase();
  if (/^\d{1,3}$/.test(clean)) {
    return `${prefix}-${clean.padStart(3, '0')}`;
  }
  const matchNoHyphen = clean.match(/^([KI])(\d{1,3})$/);
  if (matchNoHyphen) {
    return `${matchNoHyphen[1]}-${matchNoHyphen[2].padStart(3, '0')}`;
  }
  const matchWithHyphen = clean.match(/^([KI])-(\d{1,3})$/);
  if (matchWithHyphen) {
    return `${matchWithHyphen[1]}-${matchWithHyphen[2].padStart(3, '0')}`;
  }
  return clean;
}

interface ProfileScreenProps {
  appMode: AppMode;
  session: PatientSession;
  allSessions: PatientSession[];
  submittedCodes?: string[];
  draftProfile?: ProfileDraftFields;
  onDraftChange?: (draft: ProfileDraftFields) => void;
  onSaveProfile: (fields: {
    code: string;
    age: string;
    gender: string;
    education: string;
    surgery: string;
  }) => void;
  onRequestNewSession: () => void;
  onOpenResearchData?: () => void;
  onOpenResultSummary?: () => void;
  onNotify: (type: 'success' | 'error' | 'info', text: string) => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  appMode,
  session,
  allSessions,
  submittedCodes = [],
  draftProfile,
  onDraftChange,
  onSaveProfile,
  onRequestNewSession,
  onOpenResearchData,
  onOpenResultSummary,
  onNotify,
}) => {
  const codePrefix = appMode === 'kontrol' ? 'K' : 'I';

  const [code, setCode] = useState(() => (session.profileDone ? session.code : (draftProfile?.code ?? session.code)));
  const [age, setAge] = useState(() => (session.profileDone ? session.age : (draftProfile?.age ?? session.age)));
  const [gender, setGender] = useState(() => (session.profileDone ? session.gender : (draftProfile?.gender ?? session.gender)));
  const [surgery, setSurgery] = useState(() => (session.profileDone ? session.surgery : (draftProfile?.surgery ?? session.surgery)));
  const [education, setEducation] = useState(() => (session.profileDone ? session.education : (draftProfile?.education ?? session.education)));

  useEffect(() => {
    if (session.profileDone) {
      setCode(session.code);
      setAge(session.age);
      setGender(session.gender);
      setSurgery(session.surgery);
      setEducation(session.education);
    } else {
      setCode(draftProfile?.code ?? session.code);
      setAge(draftProfile?.age ?? session.age);
      setGender(draftProfile?.gender ?? session.gender);
      setSurgery(draftProfile?.surgery ?? session.surgery);
      setEducation(draftProfile?.education ?? session.education);
    }
    // Sync strictly when switching/resetting session ID or after profile save
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session.id, session.profileDone]);

  const updateField = (patch: Partial<ProfileDraftFields>) => {
    const next: ProfileDraftFields = {
      code: patch.code !== undefined ? patch.code : code,
      age: patch.age !== undefined ? patch.age : age,
      gender: patch.gender !== undefined ? patch.gender : gender,
      education: patch.education !== undefined ? patch.education : education,
      surgery: patch.surgery !== undefined ? patch.surgery : surgery,
    };
    if (patch.code !== undefined) setCode(patch.code);
    if (patch.age !== undefined) setAge(patch.age);
    if (patch.gender !== undefined) setGender(patch.gender);
    if (patch.education !== undefined) setEducation(patch.education);
    if (patch.surgery !== undefined) setSurgery(patch.surgery);
    onDraftChange?.(next);
  };

  const usedCodeSet = useMemo(() => {
    const set = new Set<string>();
    for (const c of submittedCodes) {
      const clean = c.trim().toUpperCase();
      if (/^[IK]-\d{3}$/.test(clean)) {
        set.add(clean);
      }
    }
    for (const s of allSessions) {
      if (s.id !== session.id && s.code) {
        set.add(s.code.trim().toUpperCase());
      }
    }
    if (session.pretestDone && session.code) {
      // Sesi aktif yang sudah terkunci pretest tetap diizinkan menyimpan perubahan profil non-kode
      const usedElsewhere = allSessions.some(
        (s) => s.id !== session.id && s.code.trim().toUpperCase() === session.code.trim().toUpperCase()
      );
      if (!usedElsewhere) {
        set.delete(session.code.trim().toUpperCase());
      }
    }
    return set;
  }, [submittedCodes, allSessions, session.id, session.pretestDone, session.code]);

  const validateCodeValue = (rawInput: string): { normalized: string; error: string | null } => {
    const normalized = normalizeRespondentCode(rawInput, codePrefix);
    if (!/^[IK]-\d{3}$/.test(normalized)) {
      return {
        normalized,
        error: 'Format kode salah! Harus I atau K diikuti tanda hubung dan 3 angka (contoh: I-001 atau K-001).',
      };
    }
    if (!normalized.startsWith(`${codePrefix}-`)) {
      return {
        normalized,
        error: `Kode ${normalized} tidak sesuai kelompok ${appMode === 'kontrol' ? 'Kontrol' : 'Intervensi'}. Gunakan awalan ${codePrefix}- (contoh: ${codePrefix}-001).`,
      };
    }
    if (!session.pretestDone && usedCodeSet.has(normalized)) {
      return {
        normalized,
        error: `Gagal! Kode ${normalized} sudah pernah mengisi data. Gunakan kode responden lain.`,
      };
    }
    return { normalized, error: null };
  };

  const liveCodeError = useMemo(() => {
    if (session.pretestDone || !code.trim()) return null;
    const trimmed = code.trim().toUpperCase();
    const candidate = normalizeRespondentCode(trimmed, codePrefix);
    if (usedCodeSet.has(candidate)) {
      return `Gagal! Kode ${candidate} sudah pernah mengisi data.`;
    }
    if (/^[IK]-?\d{3}$/.test(trimmed) && !candidate.startsWith(`${codePrefix}-`)) {
      return `Kode harus diawali ${codePrefix}- untuk kelompok ${appMode === 'kontrol' ? 'Kontrol' : 'Intervensi'}.`;
    }
    return null;
  }, [code, codePrefix, appMode, session.pretestDone, usedCodeSet]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const { normalized: normalizedCode, error: codeError } = validateCodeValue(code);
    setCode(normalizedCode);

    if (codeError) {
      onNotify('error', codeError);
      return;
    }

    const parsedAge = parseInt(age, 10);
    if (!Number.isFinite(parsedAge) || parsedAge < 18 || parsedAge > 120) {
      onNotify('error', 'Usia wajib diisi antara 18 hingga 120 tahun sesuai kriteria penelitian.');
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
      {/* Halodoc-Style Medical Hero Card (Clean, Full-Color Natural Photo) */}
      <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden mb-3.5 shadow-[0_2px_12px_rgba(0,0,0,0.05)]">
        <div className="relative h-40 md:h-44 w-full overflow-hidden bg-slate-100">
          <img
            src="/assets/banner_profile_patient.jpg"
            alt="Registrasi Konseling Pra-Bedah Pasien"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
        </div>
        <div className="p-4 bg-gradient-to-b from-white to-[#f0f9ff]/50 border-t border-slate-100">
          <div className="text-xs font-bold text-[#00629b] mb-1">
            Tahap 1 · Registrasi Pra-Bedah
          </div>
          <h2 className="text-lg font-black text-slate-900 leading-snug">
            Data Responden &amp; Profil Pasien
          </h2>
          <p className="text-[calc(0.95rem*var(--font-scale,1))] text-slate-700 leading-relaxed mt-1">
            Gunakan kode responden resmi (bukan nama/no RM). Dilanjutkan dengan pengisian pretest APAIS bersama perawat.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200/90 rounded-2xl p-4 md:p-5 mb-4 shadow-sm"
      >
        <div className="mb-4">
          <label htmlFor="inputCode" className="block text-sm font-extrabold text-slate-800 mb-2 flex items-center gap-1.5">
            <span>👤</span>
            <span>Kode Responden *</span>
          </label>
          <input
            id="inputCode"
            type="text"
            value={code}
            disabled={session.pretestDone}
            onChange={(e) => updateField({ code: e.target.value })}
            onBlur={() => {
              if (code.trim()) {
                const { normalized } = validateCodeValue(code);
                updateField({ code: normalized });
              }
            }}
            placeholder={`Contoh: ${codePrefix}-001`}
            autoComplete="off"
            aria-invalid={Boolean(liveCodeError)}
            className={`w-full h-13 px-4 text-base md:text-lg border-[1.5px] rounded-xl bg-white text-slate-900 outline-none focus:ring-4 disabled:bg-slate-100 disabled:text-slate-500 font-mono font-black uppercase transition-all ${
              liveCodeError
                ? 'border-red-500 focus:border-red-600 focus:ring-red-200/60'
                : 'border-slate-300 focus:border-[#00629b] focus:ring-[#0284c7]/20'
            }`}
          />
          {liveCodeError && (
            <div
              role="alert"
              className="mt-2 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs md:text-sm font-bold text-red-700"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <span>{liveCodeError}</span>
            </div>
          )}
          <div className="text-xs md:text-sm text-slate-600 leading-relaxed mt-2">
            Format resmi: <strong className="text-[#00629b] font-bold">{codePrefix}-001</strong>,{' '}
            <strong className="text-[#00629b] font-bold">{codePrefix}-002</strong>, dst. Jangan menuliskan nama atau nomor rekam medis.
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3.5 mb-4">
          <div>
            <label htmlFor="inputAge" className="block text-sm font-extrabold text-slate-800 mb-2">
              Usia (Tahun) *
            </label>
            <input
              id="inputAge"
              type="number"
              min={18}
              max={120}
              value={age}
              onChange={(e) => updateField({ age: e.target.value })}
              placeholder="Contoh: 62"
              className="w-full h-13 px-4 text-base md:text-lg border-[1.5px] border-slate-300 rounded-xl bg-white text-slate-900 outline-none focus:border-[#00629b] focus:ring-4 focus:ring-[#0284c7]/20 transition-all tabular-nums font-bold"
            />
          </div>

          <div>
            <label htmlFor="inputGender" className="block text-sm font-extrabold text-slate-800 mb-2">
              Jenis Kelamin *
            </label>
            <select
              id="inputGender"
              value={gender}
              onChange={(e) => updateField({ gender: e.target.value })}
              className="w-full h-13 px-3.5 text-base border-[1.5px] border-slate-300 rounded-xl bg-white text-slate-900 outline-none focus:border-[#00629b] focus:ring-4 focus:ring-[#0284c7]/20 transition-all font-semibold"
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

        <div className="mb-4">
          <label htmlFor="inputSurgery" className="block text-sm font-extrabold text-slate-800 mb-2">
            Rencana Tindakan Operasi *
          </label>
          <input
            id="inputSurgery"
            type="text"
            value={surgery}
            onChange={(e) => updateField({ surgery: e.target.value })}
            placeholder="Contoh: Apendiktomi"
            className="w-full h-13 px-4 text-base md:text-lg border-[1.5px] border-slate-300 rounded-xl bg-white text-slate-900 outline-none focus:border-[#00629b] focus:ring-4 focus:ring-[#0284c7]/20 transition-all font-medium"
          />
          <div className="flex flex-wrap gap-2 mt-2.5">
            {SURGERY_QUICK_CHIPS.map((chip, idx) => {
              const chipColors = [
                'bg-teal-50 border-teal-300 text-teal-900 hover:bg-teal-100',
                'bg-sky-50 border-sky-300 text-sky-900 hover:bg-sky-100',
                'bg-indigo-50 border-indigo-300 text-indigo-900 hover:bg-indigo-100',
              ];
              const chipColor = chipColors[idx % chipColors.length];
              return (
                <button
                  key={chip.value}
                  type="button"
                  onClick={() => updateField({ surgery: chip.value })}
                  className={`border font-extrabold text-xs md:text-sm px-3.5 py-2 rounded-xl cursor-pointer transition-all shadow-2xs ${chipColor}`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mb-4">
          <label
            htmlFor="inputEducation"
            className="block text-sm font-extrabold text-slate-800 mb-2"
          >
            Pendidikan Terakhir *
          </label>
          <select
            id="inputEducation"
            value={education}
            onChange={(e) => updateField({ education: e.target.value })}
            className="w-full h-13 px-3.5 text-base border-[1.5px] border-slate-300 rounded-xl bg-white text-slate-900 outline-none focus:border-[#00629b] focus:ring-4 focus:ring-[#0284c7]/20 transition-all font-semibold"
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
          className="w-full min-h-[52px] bg-gradient-to-r from-[#00629b] to-[#0d9488] hover:from-[#004c7a] hover:to-[#0f766e] active:scale-[0.98] text-white text-base font-black px-4 py-3.5 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-teal-700/25 transition-all cursor-pointer mt-4"
        >
          <span>
            {session.pretestDone ? 'Simpan & Lanjutkan' : 'Simpan & Lanjut ke Pretest'}
          </span>
          <span className="text-lg">➔</span>
        </button>

        {session.posttestDone && onOpenResultSummary && (
          <button
            type="button"
            onClick={onOpenResultSummary}
            className="w-full min-h-[48px] bg-emerald-50 border border-emerald-300 hover:bg-emerald-100/80 text-emerald-900 text-sm md:text-base font-black px-4 py-2.5 rounded-2xl flex items-center justify-center gap-2 cursor-pointer mt-3 transition-all shadow-2xs"
          >
            <Activity className="w-4 h-4 text-emerald-700" />
            <span>Lihat Kesimpulan Hasil Pre &amp; Post</span>
          </button>
        )}

        {session.profileDone && (
          <button
            type="button"
            onClick={onRequestNewSession}
            className="w-full min-h-[48px] bg-gradient-to-r from-sky-50 to-teal-50 border border-teal-300 hover:bg-teal-100/70 text-[#00629b] text-sm md:text-base font-black px-4 py-2.5 rounded-2xl flex items-center justify-center gap-2 cursor-pointer mt-3 transition-all shadow-2xs"
          >
            <span className="text-base">🔄</span>
            <span>Mulai Sesi Pasien Baru</span>
          </button>
        )}
      </form>

      {/* Akses Khusus Petugas Riset (selalu tersedia di kelompok Kontrol & Intervensi) */}
      {onOpenResearchData && (
        <div className="mt-3.5 pt-1 text-center">
          <button
            type="button"
            onClick={onOpenResearchData}
            className="inline-flex items-center justify-center gap-2 text-xs font-bold text-[#00629b] hover:text-[#004c7a] bg-gradient-to-r from-sky-50 to-indigo-50 hover:bg-sky-100 border border-sky-200 rounded-xl px-4 py-2.5 cursor-pointer shadow-xs transition-colors"
          >
            <CloudUpload className="w-4 h-4 text-[#00629b]" />
            <span>🔒 Rekap Data Riset &amp; Google Sheets</span>
          </button>
        </div>
      )}
    </section>
  );
};
