import React, { useEffect, useRef, useState } from 'react';
import { APAIS_LIKERT_OPTIONS, APAIS_QUESTIONS } from '../data/checklistData';
import {
  EvaluationStage,
  EvaluationSyncStatus,
  PatientSession,
} from '../types/models';

interface EvaluationScreenProps {
  session: PatientSession;
  stage: EvaluationStage;
  kontrolWaitingForPosttest: boolean;
  syncStatus: EvaluationSyncStatus;
  isSubmitting: boolean;
  draftAnswers: (number | null)[];
  onDraftAnswersChange: (next: (number | null)[]) => void;
  onStartKontrolPosttest: () => void;
  onSubmitStage: (answers: [number, number, number, number, number, number]) => void;
}

export const EvaluationScreen: React.FC<EvaluationScreenProps> = ({
  session,
  stage,
  kontrolWaitingForPosttest,
  syncStatus,
  isSubmitting,
  draftAnswers,
  onDraftAnswersChange,
  onStartKontrolPosttest,
  onSubmitStage,
}) => {
  const answers = draftAnswers;
  const [missingItems, setMissingItems] = useState<number[]>([]);
  const [validationError, setValidationError] = useState<string>('');
  const questionRefs = useRef<Record<number, HTMLDivElement | null>>({});

  useEffect(() => {
    setMissingItems([]);
    setValidationError('');
  }, [session.id, stage, kontrolWaitingForPosttest]);

  const isComplete = answers.every((v) => v !== null);
  const anxietyScore = isComplete
    ? (answers[0] ?? 0) + (answers[1] ?? 0) + (answers[3] ?? 0) + (answers[4] ?? 0)
    : null;
  const infoScore = isComplete ? (answers[2] ?? 0) + (answers[5] ?? 0) : null;

  const isPre = stage === 'pretest';

  const handleSelectOption = (questionIndex: number, val: number) => {
    onDraftAnswersChange(answers.map((curr, idx) => (idx === questionIndex ? val : curr)));
    setMissingItems((prev) => prev.filter((num) => num !== questionIndex + 1));
    if (validationError) setValidationError('');
  };

  const handleSave = () => {
    const missing: number[] = [];
    answers.forEach((v, idx) => {
      if (v === null) missing.push(idx + 1);
    });

    if (missing.length > 0) {
      setMissingItems(missing);
      setValidationError(
        `Mohon jawab semua pernyataan. Belum terjawab: nomor ${missing.join(', ')}.`
      );
      const firstEl = questionRefs.current[missing[0]];
      firstEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    setMissingItems([]);
    setValidationError('');
    onSubmitStage(answers as [number, number, number, number, number, number]);
  };

  const LIKERT_SPECTRUM: Record<number, { activeBg: string; activeRing: string; inactiveBg: string; inactiveBorder: string; inactiveText: string }> = {
    1: {
      activeBg: 'bg-[#059669] text-white shadow-sm',
      activeRing: 'ring-3 ring-emerald-200',
      inactiveBg: 'bg-emerald-50/30',
      inactiveBorder: 'border-emerald-200/80',
      inactiveText: 'text-emerald-900',
    },
    2: {
      activeBg: 'bg-[#0d9488] text-white shadow-sm',
      activeRing: 'ring-3 ring-teal-200',
      inactiveBg: 'bg-teal-50/30',
      inactiveBorder: 'border-teal-200/80',
      inactiveText: 'text-teal-900',
    },
    3: {
      activeBg: 'bg-[#0284c7] text-white shadow-sm',
      activeRing: 'ring-3 ring-sky-200',
      inactiveBg: 'bg-sky-50/30',
      inactiveBorder: 'border-sky-200/80',
      inactiveText: 'text-sky-900',
    },
    4: {
      activeBg: 'bg-[#d97706] text-white shadow-sm',
      activeRing: 'ring-3 ring-amber-200',
      inactiveBg: 'bg-amber-50/30',
      inactiveBorder: 'border-amber-200/80',
      inactiveText: 'text-amber-900',
    },
    5: {
      activeBg: 'bg-[#e11d48] text-white shadow-sm',
      activeRing: 'ring-3 ring-rose-200',
      inactiveBg: 'bg-rose-50/30',
      inactiveBorder: 'border-rose-200/80',
      inactiveText: 'text-rose-900',
    },
  };

  return (
    <section>
      {/* Halodoc-Style Medical Hero Card (Clean, Full-Color Natural Photo) */}
      <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden mb-3.5 shadow-[0_2px_12px_rgba(0,0,0,0.05)]">
        <div className="relative h-40 md:h-44 w-full overflow-hidden bg-slate-100">
          <img
            src="/assets/banner_evaluasi_doctor.jpg"
            alt="Evaluasi Tingkat Kecemasan Pasien dengan Kuesioner APAIS"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
        </div>
        <div className="p-4 bg-gradient-to-b from-white to-[#f0f9ff]/50 border-t border-slate-100">
          <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#0284c7] mb-1">
            <span>{isPre ? 'Tahap 1 · Pretest APAIS (Sebelum Edukasi)' : 'Tahap 3 · Posttest APAIS (Setelah Edukasi)'}</span>
            <span className="font-mono text-slate-700 font-black">{session.code}</span>
          </div>
          <h2 className="text-lg font-black text-slate-900 leading-snug">
            Kuesioner APAIS Versi Indonesia
          </h2>
          <p className="text-[calc(0.95rem*var(--font-scale,1))] text-slate-700 leading-relaxed mt-1">
            Petugas membacakan tiap pernyataan kepada responden <strong className="text-slate-900 font-mono bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200 font-black">{session.code}</strong>, lalu memilih respons pada skala 1 (Sama sekali tidak) hingga 5 (Amat sangat).
          </p>
        </div>
      </div>

      {kontrolWaitingForPosttest ? (
        <div className="bg-white border border-[#ccfbf1] rounded-2xl p-5 mb-4 shadow-md">
          <div className="text-base font-black text-slate-900 mb-2">Pretest Berhasil Disimpan</div>
          <p className="text-sm text-slate-600 leading-relaxed mb-4">
            Silakan lanjutkan edukasi standar oleh perawat. Setelah edukasi standar selesai diberikan, tekan
            tombol di bawah untuk mengisi posttest APAIS.
          </p>
          <button
            type="button"
            onClick={onStartKontrolPosttest}
            className="w-full min-h-[52px] bg-gradient-to-r from-[#00629b] to-[#0d9488] hover:from-[#004c7a] hover:to-[#0f766e] active:scale-[0.98] text-white text-base font-black px-4 py-3.5 rounded-2xl flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-teal-700/25 transition-all"
          >
            <span>Lanjut ke Posttest APAIS</span>
            <span className="text-lg">➔</span>
          </button>
        </div>
      ) : (
        <div>
          {/* Dual Score Summary Card: Crimson/Rose for Anxiety, Cyan/Sky for Info Need */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="bg-gradient-to-br from-rose-50 via-rose-50/60 to-red-50 border border-rose-200/90 rounded-2xl p-4 text-center shadow-xs">
              <div className="text-xs md:text-sm text-rose-900 font-extrabold mb-0.5 flex items-center justify-center gap-1.5">
                <span>❤️</span>
                <span>Skor Kecemasan</span>
              </div>
              <div className="text-3xl md:text-4xl font-black text-[#e11d48] tabular-nums my-1">
                {anxietyScore !== null ? anxietyScore : '—'}
              </div>
              <div className="text-xs text-rose-700 font-semibold">(A-Sum: Rentang 4 - 20)</div>
            </div>

            <div className="bg-gradient-to-br from-sky-50 via-sky-50/60 to-blue-50 border border-sky-200/90 rounded-2xl p-4 text-center shadow-xs">
              <div className="text-xs md:text-sm text-sky-900 font-extrabold mb-0.5 flex items-center justify-center gap-1.5">
                <span>ℹ️</span>
                <span>Kebutuhan Informasi</span>
              </div>
              <div className="text-3xl md:text-4xl font-black text-[#0284c7] tabular-nums my-1">
                {infoScore !== null ? infoScore : '—'}
              </div>
              <div className="text-xs text-sky-700 font-semibold">(I-Sum: Rentang 2 - 10)</div>
            </div>
          </div>

          <div className="bg-white border border-slate-200/90 rounded-2xl p-4 md:p-5 mb-4 shadow-sm">
            <div className="text-xs md:text-sm font-semibold text-slate-700 mb-4 leading-relaxed p-3 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="font-extrabold text-slate-900 mr-1.5 block md:inline mb-1 md:mb-0">Petunjuk Skala Pilihan:</span>
              <span>
                <span className="text-emerald-700 font-black">1</span> = Sama sekali tidak ·{' '}
                <span className="text-teal-700 font-black">2</span> = Tidak terlalu ·{' '}
                <span className="text-sky-700 font-black">3</span> = Sedikit ·{' '}
                <span className="text-amber-700 font-black">4</span> = Agak ·{' '}
                <span className="text-rose-700 font-black">5</span> = Sangat cemas
              </span>
            </div>

            {APAIS_QUESTIONS.map((item, idx) => {
              const selectedVal = answers[idx];
              const isMissing = missingItems.includes(item.number);

              const cardStyle = isMissing
                ? 'border-rose-400 bg-rose-50/60 shadow-xs ring-2 ring-rose-200'
                : 'border-slate-200/90 bg-white hover:border-slate-300';

              // Clean display question text (strip redundant starting number if present)
              const cleanQuestionText = item.question.replace(/^\d+\.\s*/, '');

              return (
                <div
                  key={item.number}
                  ref={(el) => {
                    questionRefs.current[item.number] = el;
                  }}
                  className={`border rounded-2xl p-4 md:p-4.5 mb-3.5 transition-all ${cardStyle}`}
                >
                  <div className="flex items-start justify-between gap-3 mb-3.5">
                    <div className="flex items-start gap-2.5 text-sm md:text-base font-bold text-slate-950 leading-relaxed">
                      <span className="w-6 h-6 rounded-full bg-[#00629b] text-white flex items-center justify-center text-xs font-black shrink-0 mt-0.5 shadow-2xs">
                        {item.number}
                      </span>
                      <span>{cleanQuestionText}</span>
                    </div>
                    {item.isInfoNeed ? (
                      <span className="text-xs font-extrabold text-sky-800 bg-sky-100 border border-sky-300 px-2.5 py-0.5 rounded-full shrink-0 shadow-2xs">
                        Info
                      </span>
                    ) : (
                      <span className="text-xs font-extrabold text-rose-800 bg-rose-100 border border-rose-300 px-2.5 py-0.5 rounded-full shrink-0 shadow-2xs">
                        Cemas
                      </span>
                    )}
                  </div>

                  {/* Horizontal 5-point touch nodes with vivid semantic color spectrum and larger text */}
                  <div className="grid grid-cols-5 gap-1.5 md:gap-2">
                    {APAIS_LIKERT_OPTIONS.map((opt) => {
                      const active = selectedVal === opt.value;
                      const spectrum = LIKERT_SPECTRUM[opt.value];

                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => handleSelectOption(idx, opt.value)}
                          className={`min-h-[58px] py-2 px-1 rounded-xl text-center cursor-pointer transition-all duration-150 flex flex-col items-center justify-center gap-1 active:scale-95 border ${
                            active
                              ? `${spectrum.activeBg} ${spectrum.activeRing} border-transparent`
                              : `${spectrum.inactiveBg} ${spectrum.inactiveBorder} ${spectrum.inactiveText} hover:brightness-95`
                          }`}
                        >
                          <span className="font-black text-base md:text-lg leading-none tabular-nums">
                            {opt.value}
                          </span>
                          <span
                            className={`text-[10.5px] md:text-xs leading-tight font-extrabold ${
                              active ? 'text-white' : 'opacity-95'
                            }`}
                          >
                            {opt.shortLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleSave}
              className="w-full min-h-[52px] bg-gradient-to-r from-[#00629b] to-[#0d9488] hover:from-[#004c7a] hover:to-[#0f766e] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed text-white text-base font-black px-4 py-3.5 rounded-2xl flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-teal-700/25 transition-all mt-4"
            >
              <span className="text-lg">💾</span>
              <span>{isPre ? 'Simpan Pretest & Lanjut' : 'Simpan Posttest & Selesai'}</span>
            </button>

            {validationError && (
              <div className="bg-rose-50 border border-rose-300 text-[#e11d48] px-3.5 py-2.5 rounded-xl text-xs font-bold mt-3 shadow-2xs">
                ⚠️ {validationError}
              </div>
            )}

            {syncStatus.state !== 'idle' && (
              <div
                className={`px-3.5 py-2.5 rounded-xl text-xs font-bold mt-3 border shadow-2xs ${
                  syncStatus.state === 'loading'
                    ? 'bg-sky-50 border-sky-300 text-sky-800'
                    : syncStatus.state === 'success'
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                      : 'bg-rose-50 border-rose-300 text-[#e11d48]'
                }`}
              >
                {syncStatus.message}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
