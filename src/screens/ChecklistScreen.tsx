import React from 'react';
import { CHECKLIST_DOMAINS } from '../data/checklistData';
import {
  ChecklistStepBox,
  countCompletedDomains,
  DOMAIN_KEYS,
  DomainKey,
} from '../types/models';

interface ChecklistScreenProps {
  checklist: Record<DomainKey, boolean>;
  onToggleDomain: (key: DomainKey) => void;
  onOpenVideo: () => void;
  onOpenBreathing: () => void;
  onProceedToPosttest: () => void;
}

const StepBoxView: React.FC<{ box: ChecklistStepBox }> = ({ box }) => (
  <div className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-800 mb-2 leading-relaxed">
    <span className="block font-bold text-slate-900 mb-1.5 text-[12.5px] leading-snug">
      {box.title}
    </span>
    {box.intro && <div className="text-slate-700 mb-1.5 leading-relaxed">{box.intro}</div>}
    {box.bullets.map((b, idx) => (
      <div key={idx} className="mb-1.5 last:mb-0 leading-relaxed">
        • {b.boldPrefix && <strong className="font-bold text-slate-900">{b.boldPrefix} </strong>}
        <span>{b.text}</span>
      </div>
    ))}
  </div>
);

export const ChecklistScreen: React.FC<ChecklistScreenProps> = ({
  checklist,
  onToggleDomain,
  onOpenVideo,
  onOpenBreathing,
  onProceedToPosttest,
}) => {
  const doneCount = countCompletedDomains(checklist);
  const totalCount = DOMAIN_KEYS.length; // 6 domains
  const pct = Math.round((doneCount / totalCount) * 100);

  return (
    <section>
      <div className="bg-gradient-to-br from-[#0d9488] to-[#00629b] text-white rounded-2xl p-4 mb-3 shadow-sm">
        <div className="text-[10.5px] font-bold uppercase tracking-wide text-teal-200 flex items-center justify-between mb-1">
          <span>Diadaptasi dari Dawod et al. (2024)</span>
          <span>✓</span>
        </div>
        <h2 className="text-base font-extrabold leading-snug mb-1">Checklist Edukasi Pra-Bedah</h2>
        <p className="text-xs opacity-95 leading-relaxed">
          6 Domain Konseling Utama untuk memastikan kesiapan fisik, mental, dan menurunkan kecemasan.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3.5 mb-3 shadow-2xs flex items-center justify-between gap-3">
        <div>
          <div className="text-[13.5px] font-bold text-slate-800 leading-snug">
            Kemajuan Edukasi Pasien
          </div>
          <div className="text-[11.5px] text-slate-600 leading-snug">
            {doneCount} dari {totalCount} Domain Selesai
          </div>
        </div>
        <div className="text-base font-extrabold text-[#00629b] shrink-0">{pct}%</div>
      </div>

      {CHECKLIST_DOMAINS.map((domain) => {
        const checked = Boolean(checklist[domain.key]);
        return (
          <div
            key={domain.key}
            className={`bg-white border-[1.5px] rounded-2xl p-3.5 mb-3 shadow-2xs transition-colors ${
              checked ? 'border-teal-400' : 'border-slate-200'
            }`}
          >
            <label className="flex items-start gap-2.5 cursor-pointer mb-2">
              <input
                type="checkbox"
                checked={checked}
                onChange={() => onToggleDomain(domain.key)}
                className="w-5 h-5 min-w-5 min-h-5 accent-[#0d9488] cursor-pointer mt-0.5 shrink-0"
              />
              <div>
                <span className="text-[10px] font-bold uppercase bg-[#f0fdfa] text-[#0f766e] px-2 py-0.5 rounded inline-block mb-1">
                  {domain.badge}
                </span>
                <div className="text-sm font-extrabold text-slate-900 leading-snug">
                  {domain.title}
                </div>
              </div>
            </label>

            <div className="text-[12.5px] text-slate-700 leading-relaxed mb-2.5">
              {domain.description}
            </div>

            {domain.stepBoxes.map((box, idx) => (
              <StepBoxView key={idx} box={box} />
            ))}

            {domain.afterActionStepBoxes?.map((box, idx) => (
              <StepBoxView key={`after-${idx}`} box={box} />
            ))}

            {domain.reassurance && (
              <div className="bg-[#eef8ff] border border-blue-200 rounded-xl px-3 py-2.5 text-[11.8px] font-semibold text-[#004c7a] leading-relaxed mt-1">
                {domain.reassurance}
              </div>
            )}
          </div>
        );
      })}

      {/* Fitur Tambahan Relaksasi Napas Mandiri (Terpisah dari checklist) */}
      <div className="bg-gradient-to-br from-[#f8fafc] to-[#f0fdfa] border-[1.5px] border-teal-200 rounded-2xl p-3.5 mb-3 shadow-2xs">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="text-[10px] font-bold uppercase bg-teal-100 text-[#0f766e] px-2 py-0.5 rounded inline-block">
            Fitur Tambahan Pasien
          </span>
          <span className="text-xs font-semibold text-slate-500">Latihan Mandiri</span>
        </div>
        <div className="text-sm font-extrabold text-slate-900 leading-snug mb-1">
          Latihan Terapi Napas Dalam (Pola 4-2-6 Detik) &amp; Video Edukasi
        </div>
        <div className="text-[12px] text-slate-600 leading-relaxed mb-3">
          Latihan relaksasi terpandu untuk membantu menurunkan ketegangan fisik dan menenangkan pikiran sebelum tindakan operasi.
        </div>
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={onOpenBreathing}
            className="w-full min-h-[46px] rounded-xl bg-[#0d9488] hover:bg-[#0f766e] text-white text-[12.5px] font-bold px-3 py-2 flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
          >
            <span>🌬️</span>
            <span>Buka Panduan Napas Dalam Interaktif (Pola 4-2-6)</span>
          </button>
          <button
            type="button"
            onClick={onOpenVideo}
            className="w-full min-h-[44px] rounded-xl bg-white border-[1.5px] border-red-300 hover:bg-red-50 text-red-700 text-[12.5px] font-bold px-3 py-2 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>▶</span>
            <span>Tonton Video Edukasi Relaksasi</span>
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={onProceedToPosttest}
        className="w-full min-h-[44px] bg-[#00629b] hover:bg-[#004c7a] text-white text-sm font-bold px-3.5 py-2.5 rounded-xl flex items-center justify-center gap-2 shadow-sm cursor-pointer mt-2.5"
      >
        <span>Lanjut ke Posttest APAIS</span>
        <span>➔</span>
      </button>
    </section>
  );
};
