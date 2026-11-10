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
  onStartKontrolPosttest: () => void;
  onSubmitStage: (answers: [number, number, number, number, number, number]) => void;
}

export const EvaluationScreen: React.FC<EvaluationScreenProps> = ({
  session,
  stage,
  kontrolWaitingForPosttest,
  syncStatus,
  isSubmitting,
  onStartKontrolPosttest,
  onSubmitStage,
}) => {
  const [answers, setAnswers] = useState<(number | null)[]>([null, null, null, null, null, null]);
  const [missingItems, setMissingItems] = useState<number[]>([]);
  const [validationError, setValidationError] = useState<string>('');
  const questionRefs = useRef<Record<number, HTMLDivElement | null>>({});

  useEffect(() => {
    setAnswers([null, null, null, null, null, null]);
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
    setAnswers((prev) => prev.map((curr, idx) => (idx === questionIndex ? val : curr)));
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

  return (
    <section>
      <div className="bg-gradient-to-br from-[#4f46e5] to-[#00629b] text-white rounded-2xl p-4 mb-3 shadow-sm">
        <div className="text-[10.5px] font-bold uppercase tracking-wide text-teal-200 flex items-center justify-between mb-1">
          <span>{isPre ? 'Pretest (sebelum perlakuan)' : 'Posttest (setelah perlakuan)'}</span>
          <span>📊</span>
        </div>
        <h2 className="text-base font-extrabold leading-snug mb-1">
          Kuesioner APAIS Versi Indonesia
        </h2>
        <p className="text-xs opacity-95 leading-relaxed">
          Responden <strong>{session.code}</strong>. Petugas membacakan tiap pernyataan, lalu memasukkan jawaban responden pada skala 1 sampai 5.
        </p>
      </div>

      {kontrolWaitingForPosttest ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-4 mb-3 shadow-2xs">
          <div className="text-[13.5px] font-bold text-slate-800 mb-2">Pretest tersimpan</div>
          <p className="text-[12.5px] text-slate-700 leading-relaxed mb-3">
            Silakan lanjutkan edukasi standar oleh perawat. Setelah edukasi standar selesai, tekan
            tombol di bawah untuk mengisi posttest.
          </p>
          <button
            type="button"
            onClick={onStartKontrolPosttest}
            className="w-full min-h-[44px] bg-[#00629b] hover:bg-[#004c7a] text-white text-sm font-bold px-3.5 py-2.5 rounded-xl flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Lanjut ke Posttest APAIS</span>
            <span>➔</span>
          </button>
        </div>
      ) : (
        <div>
          <div className="bg-[#eef8ff] border border-blue-200 rounded-xl p-3 mb-3 flex justify-around text-center">
            <div>
              <div className="text-[11px] text-slate-600 font-semibold">Skor Kecemasan</div>
              <div className="text-lg font-extrabold text-[#00629b]">
                {anxietyScore !== null ? anxietyScore : '—'}
              </div>
              <div className="text-[9.5px] text-slate-500">(Rentang: 4 - 20)</div>
            </div>
            <div>
              <div className="text-[11px] text-slate-600 font-semibold">Kebutuhan Informasi</div>
              <div className="text-lg font-extrabold text-[#00629b]">
                {infoScore !== null ? infoScore : '—'}
              </div>
              <div className="text-[9.5px] text-slate-500">(Rentang: 2 - 10)</div>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-2.5 mb-3">
            <div className="text-[11.5px] font-bold text-slate-900 mb-2.5 leading-snug">
              Keterangan Skala Likert: 1 = Sama sekali tidak, 2 = Tidak terlalu, 3 = Sedikit, 4 =
              Agak, 5 = Sangat
            </div>

            {APAIS_QUESTIONS.map((item, idx) => {
              const selectedVal = answers[idx];
              const isMissing = missingItems.includes(item.number);

              const cardStyle = isMissing
                ? 'border-red-500 bg-red-50'
                : item.isInfoNeed
                  ? 'border-teal-200 bg-[#f0fdfa]'
                  : 'border-slate-200 bg-white';

              return (
                <div
                  key={item.number}
                  ref={(el) => {
                    questionRefs.current[item.number] = el;
                  }}
                  className={`border rounded-xl p-3 mb-2.5 transition-colors ${cardStyle}`}
                >
                  <div className="text-[12.5px] font-bold text-slate-900 mb-2 leading-snug">
                    {item.question}
                  </div>
                  <div className="grid grid-cols-5 gap-1">
                    {APAIS_LIKERT_OPTIONS.map((opt) => {
                      const active = selectedVal === opt.value;
                      return (
                        <label
                          key={opt.value}
                          className={`border rounded-lg py-1.5 px-0.5 text-center cursor-pointer text-[11px] font-semibold flex flex-col items-center gap-0.5 transition-colors ${
                            active
                              ? 'bg-[#eef8ff] border-[#00629b] text-[#004c7a]'
                              : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <input
                            type="radio"
                            name={`apais-${stage}-${item.number}`}
                            value={opt.value}
                            checked={active}
                            onChange={() => handleSelectOption(idx, opt.value)}
                            className="accent-[#00629b]"
                          />
                          <span className="font-bold">{opt.value}</span>
                          <span className="text-[10px] leading-tight">{opt.shortLabel}</span>
                        </label>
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
              className="w-full min-h-[44px] bg-[#0d9488] hover:bg-[#0f766e] disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-bold px-3.5 py-2.5 rounded-xl flex items-center justify-center gap-2 cursor-pointer mt-2.5"
            >
              <span>💾</span>
              <span>{isPre ? 'Simpan Pretest & Lanjut' : 'Simpan Posttest & Selesai'}</span>
            </button>

            {validationError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2.5 rounded-xl text-xs font-semibold mt-2.5">
                {validationError}
              </div>
            )}

            {syncStatus.state !== 'idle' && (
              <div
                className={`px-3 py-2.5 rounded-xl text-xs font-semibold mt-2.5 border ${
                  syncStatus.state === 'loading'
                    ? 'bg-sky-50 border-sky-300 text-sky-800'
                    : syncStatus.state === 'success'
                      ? 'bg-green-50 border-green-300 text-green-800'
                      : 'bg-red-50 border-red-200 text-red-700'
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
