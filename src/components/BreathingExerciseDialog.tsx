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

  let phase: BreathPhase = 'inhale';
  let remaining = 4 - tick;
  let phaseLabel = 'Tarik Napas';

  if (tick >= 4 && tick < 6) {
    phase = 'hold';
    remaining = 6 - tick;
    phaseLabel = 'Tahan Napas';
  } else if (tick >= 6) {
    phase = 'exhale';
    remaining = 12 - tick;
    phaseLabel = 'Hembuskan';
  }

  const circleScale =
    !running
      ? 'scale-100'
      : phase === 'inhale' || phase === 'hold'
        ? 'scale-120'
        : 'scale-95';

  return (
    <div className="fixed inset-0 z-[1050] bg-black/72 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-[420px] max-h-[85vh] overflow-y-auto p-5 shadow-2xl text-center">
        <div className="flex items-center justify-between gap-2.5 border-b border-slate-200 pb-3 mb-3.5 text-left">
          <h3 className="text-base font-extrabold text-slate-900">
            Latihan Napas Dalam Terpandu
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center hover:bg-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="text-xs font-bold text-[#00629b] mb-1">
          Siklus ke-{cycle} • Pola 4-2-6 Detik
        </div>

        <div className="my-7 flex items-center justify-center">
          <div
            className={`w-[156px] h-[156px] rounded-full bg-gradient-to-br from-[#0d9488] to-[#00629b] text-white flex flex-col items-center justify-center p-3.5 shadow-lg transition-transform duration-1000 ease-in-out ${circleScale}`}
          >
            <span className="text-xs font-bold opacity-90">{phaseLabel}</span>
            <span className="text-3xl font-extrabold leading-tight my-0.5">{remaining}s</span>
            <span className="text-[10.5px] font-semibold opacity-90 leading-tight">
              4s Tarik • 2s Tahan • 6s Hembus
            </span>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 mb-3.5">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{running ? 'Jeda' : 'Lanjut'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTick(0);
              setCycle(1);
              setRunning(true);
            }}
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Ulangi</span>
          </button>
        </div>

        <p className="text-[12.5px] text-slate-700 leading-relaxed mb-4">
          Tarik napas dalam perlahan melalui hidung (4 detik), tahan 2 detik, lalu hembuskan
          perlahan lewat bibir mengerucut (6 detik).
        </p>

        <button
          type="button"
          onClick={onComplete}
          className="w-full min-h-[44px] bg-[#00629b] hover:bg-[#004c7a] text-white text-sm font-bold px-3.5 py-2.5 rounded-xl cursor-pointer shadow-sm"
        >
          ✓ Selesai &amp; Tandai Checklist
        </button>
      </div>
    </div>
  );
};
