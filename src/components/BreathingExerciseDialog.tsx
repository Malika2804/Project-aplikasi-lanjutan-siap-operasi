import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, X } from 'lucide-react';

interface BreathingExerciseDialogProps {
  open: boolean;
  onComplete: () => void;
  onClose: () => void;
}

type BreathPhase = 'inhale' | 'hold' | 'exhale';

export const BreathingExerciseDialog: React.FC<BreathingExerciseDialogProps> = ({
  open,
  onComplete,
  onClose,
}) => {
  const [running, setRunning] = useState(true);
  const [tick, setTick] = useState(0); // 0..11 seconds per 12s 4-2-6 cycle
  const [cycle, setCycle] = useState(1);

  useEffect(() => {
    if (open) {
      setRunning(true);
      setTick(0);
      setCycle(1);
    }
  }, [open]);

  useEffect(() => {
    if (!open || !running) return;
    const id = setInterval(() => {
      setTick((prev) => {
        if (prev + 1 >= 12) {
          setCycle((c) => c + 1);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [open, running]);

  if (!open) return null;

  const phaseConfig: Record<
    BreathPhase,
    {
      label: string;
      hint: string;
      circleGradient: string;
      ringClass: string;
      shadowClass: string;
      subTextClass: string;
      activeStepClass: string;
    }
  > = {
    inhale: {
      label: 'Tarik Napas',
      hint: 'Hirup lewat hidung',
      circleGradient: 'bg-gradient-to-br from-[#0284c7] via-[#00629b] to-[#06b6d4]',
      ringClass: 'ring-8 ring-sky-200/80',
      shadowClass: 'shadow-[0_14px_36px_rgba(2,132,199,0.42)]',
      subTextClass: 'text-sky-100',
      activeStepClass: 'bg-sky-50 border-sky-400 text-[#00629b] font-black shadow-2xs',
    },
    hold: {
      label: 'Tahan Napas',
      hint: 'Tahan dengan tenang',
      circleGradient: 'bg-gradient-to-br from-[#f59e0b] via-[#d97706] to-[#ea580c]',
      ringClass: 'ring-8 ring-amber-200/85',
      shadowClass: 'shadow-[0_14px_36px_rgba(217,119,6,0.42)]',
      subTextClass: 'text-amber-50',
      activeStepClass: 'bg-amber-50 border-amber-400 text-amber-900 font-black shadow-2xs',
    },
    exhale: {
      label: 'Hembuskan',
      hint: 'Keluar pelan lewat mulut',
      circleGradient: 'bg-gradient-to-br from-[#10b981] via-[#0d9488] to-[#059669]',
      ringClass: 'ring-8 ring-emerald-200/85',
      shadowClass: 'shadow-[0_14px_36px_rgba(5,150,105,0.42)]',
      subTextClass: 'text-emerald-50',
      activeStepClass: 'bg-emerald-50 border-emerald-400 text-emerald-900 font-black shadow-2xs',
    },
  };

  let phase: BreathPhase = 'inhale';
  let remaining = 4 - tick;

  if (tick >= 4 && tick < 6) {
    phase = 'hold';
    remaining = 6 - tick;
  } else if (tick >= 6) {
    phase = 'exhale';
    remaining = 12 - tick;
  }

  const activeTheme = phaseConfig[phase];

  const circleScale =
    !running
      ? 'scale-100'
      : phase === 'inhale' || phase === 'hold'
        ? 'scale-115'
        : 'scale-95';

  return (
    <div
      className="fixed inset-0 z-[1050] bg-black/72 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="breathing-dialog-title"
    >
      <div className="bg-white rounded-3xl w-full max-w-[420px] max-h-[88vh] overflow-y-auto p-5 shadow-2xl text-center">
        <div className="flex items-center justify-between gap-2.5 border-b border-slate-200 pb-3 mb-3.5 text-left">
          <div>
            <div className="text-xs font-bold text-[#0d9488] tabular-nums">
              Siklus ke-{cycle} · Pola 4-2-6 Detik
            </div>
            <h3 id="breathing-dialog-title" className="text-lg font-black text-slate-900 leading-snug">
              Latihan Napas Dalam Terpandu
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup latihan napas"
            className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-slate-100 text-slate-700 flex items-center justify-center hover:bg-slate-200 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Lingkaran Panduan Napas dengan Warna Berbeda per Fase */}
        <div className="my-7 flex items-center justify-center">
          <div
            className={`w-[178px] h-[178px] rounded-full text-white flex flex-col items-center justify-center p-4 transition-all duration-700 ease-in-out ${activeTheme.circleGradient} ${activeTheme.ringClass} ${activeTheme.shadowClass} ${circleScale}`}
          >
            <span className={`text-sm font-black uppercase tracking-wider ${activeTheme.subTextClass}`}>
              {activeTheme.label}
            </span>
            <span className="text-4xl font-black leading-tight my-1 tabular-nums drop-shadow-xs">
              {remaining}s
            </span>
            <span className={`text-xs font-bold leading-snug ${activeTheme.subTextClass}`}>
              {activeTheme.hint}
            </span>
          </div>
        </div>

        {/* Indikator Warna Fase untuk Pasien */}
        <div className="grid grid-cols-3 gap-2 mb-4 text-xs tabular-nums">
          <div
            className={`rounded-xl border px-2 py-2 transition-all duration-300 ${
              phase === 'inhale'
                ? phaseConfig.inhale.activeStepClass
                : 'bg-slate-50 border-slate-200 text-slate-600 font-semibold'
            }`}
          >
            <div className="flex items-center justify-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#0284c7] shrink-0" aria-hidden="true" />
              <span>Tarik</span>
            </div>
            <div className="mt-0.5 text-[11px] opacity-85">4 detik</div>
          </div>

          <div
            className={`rounded-xl border px-2 py-2 transition-all duration-300 ${
              phase === 'hold'
                ? phaseConfig.hold.activeStepClass
                : 'bg-slate-50 border-slate-200 text-slate-600 font-semibold'
            }`}
          >
            <div className="flex items-center justify-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#d97706] shrink-0" aria-hidden="true" />
              <span>Tahan</span>
            </div>
            <div className="mt-0.5 text-[11px] opacity-85">2 detik</div>
          </div>

          <div
            className={`rounded-xl border px-2 py-2 transition-all duration-300 ${
              phase === 'exhale'
                ? phaseConfig.exhale.activeStepClass
                : 'bg-slate-50 border-slate-200 text-slate-600 font-semibold'
            }`}
          >
            <div className="flex items-center justify-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#059669] shrink-0" aria-hidden="true" />
              <span>Hembus</span>
            </div>
            <div className="mt-0.5 text-[11px] opacity-85">6 detik</div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2.5 mb-4">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-sm font-extrabold flex items-center gap-2 cursor-pointer transition-colors shadow-2xs"
          >
            {running ? <Pause className="w-4 h-4 text-[#00629b]" /> : <Play className="w-4 h-4 text-[#00629b]" />}
            <span>{running ? 'Jeda' : 'Lanjut'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTick(0);
              setCycle(1);
              setRunning(true);
            }}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-sm font-extrabold flex items-center gap-2 cursor-pointer transition-colors shadow-2xs"
          >
            <RotateCcw className="w-4 h-4 text-[#00629b]" />
            <span>Ulangi</span>
          </button>
        </div>

        <p className="text-[calc(0.94rem*var(--font-scale,1))] text-slate-700 leading-relaxed mb-5">
          Ikuti warna lingkaran: <strong>Biru</strong> untuk tarik napas perlahan lewat hidung (4 detik),{' '}
          <strong>Kuning</strong> untuk tahan (2 detik), dan <strong>Hijau</strong> untuk hembuskan pelan lewat bibir (6 detik).
        </p>

        <button
          type="button"
          onClick={onComplete}
          className="w-full min-h-[52px] bg-gradient-to-r from-[#00629b] to-[#0d9488] hover:from-[#004c7a] hover:to-[#0f766e] active:scale-[0.98] text-white text-base font-black px-4 py-3.5 rounded-2xl cursor-pointer shadow-lg shadow-teal-700/25 transition-all"
        >
          ✓ Selesai &amp; Tandai Checklist
        </button>
      </div>
    </div>
  );
};
