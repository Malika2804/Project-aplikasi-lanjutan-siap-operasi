import React, { useState } from 'react';
import { Check, ChevronDown, ImageIcon } from 'lucide-react';
import { CHECKLIST_DOMAINS } from '../data/checklistData';
import {
  ChecklistDomain,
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

interface DomainColorConfig {
  badgeText: string;
  checkedBorder: string;
  checkedBg: string;
  stepBoxBg: string;
  stepBoxBorder: string;
  reassuranceBg: string;
  reassuranceText: string;
  reassuranceBorder: string;
  bulletDot: string;
}

const DOMAIN_COLOR_THEMES: Record<DomainKey, DomainColorConfig> = {
  procedure: {
    badgeText: 'text-sky-700',
    checkedBorder: 'border-sky-300',
    checkedBg: 'bg-sky-50/35',
    stepBoxBg: 'bg-sky-50/45',
    stepBoxBorder: 'border-sky-200/80',
    reassuranceBg: 'bg-sky-50',
    reassuranceText: 'text-sky-900',
    reassuranceBorder: 'border-sky-200',
    bulletDot: 'text-sky-600',
  },
  risk: {
    badgeText: 'text-amber-700',
    checkedBorder: 'border-amber-300',
    checkedBg: 'bg-amber-50/35',
    stepBoxBg: 'bg-amber-50/45',
    stepBoxBorder: 'border-amber-200/80',
    reassuranceBg: 'bg-amber-50',
    reassuranceText: 'text-amber-900',
    reassuranceBorder: 'border-amber-200',
    bulletDot: 'text-amber-600',
  },
  anesthesia: {
    badgeText: 'text-indigo-700',
    checkedBorder: 'border-indigo-300',
    checkedBg: 'bg-indigo-50/35',
    stepBoxBg: 'bg-indigo-50/45',
    stepBoxBorder: 'border-indigo-200/80',
    reassuranceBg: 'bg-indigo-50',
    reassuranceText: 'text-indigo-900',
    reassuranceBorder: 'border-indigo-200',
    bulletDot: 'text-indigo-600',
  },
  prep: {
    badgeText: 'text-teal-700',
    checkedBorder: 'border-teal-300',
    checkedBg: 'bg-teal-50/35',
    stepBoxBg: 'bg-teal-50/45',
    stepBoxBorder: 'border-teal-200/80',
    reassuranceBg: 'bg-teal-50',
    reassuranceText: 'text-teal-900',
    reassuranceBorder: 'border-teal-200',
    bulletDot: 'text-teal-600',
  },
  postop: {
    badgeText: 'text-emerald-700',
    checkedBorder: 'border-emerald-300',
    checkedBg: 'bg-emerald-50/35',
    stepBoxBg: 'bg-emerald-50/45',
    stepBoxBorder: 'border-emerald-200/80',
    reassuranceBg: 'bg-emerald-50',
    reassuranceText: 'text-emerald-900',
    reassuranceBorder: 'border-emerald-200',
    bulletDot: 'text-emerald-600',
  },
  pain: {
    badgeText: 'text-rose-700',
    checkedBorder: 'border-rose-300',
    checkedBg: 'bg-rose-50/35',
    stepBoxBg: 'bg-rose-50/45',
    stepBoxBorder: 'border-rose-200/80',
    reassuranceBg: 'bg-rose-50',
    reassuranceText: 'text-rose-900',
    reassuranceBorder: 'border-rose-200',
    bulletDot: 'text-rose-600',
  },
};

const DomainVisualCard: React.FC<{ domain: ChecklistDomain }> = ({ domain }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (!domain.image) return null;

  return (
    <figure className="rounded-xl overflow-hidden border border-slate-200/90 bg-slate-50 mb-4 shadow-2xs">
      {!imgFailed ? (
        <div className="relative aspect-video w-full overflow-hidden bg-slate-100">
          <img
            src={domain.image}
            alt={domain.imageAlt || domain.title}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover object-center"
          />
        </div>
      ) : (
        <div className="aspect-video w-full bg-gradient-to-br from-sky-50 via-teal-50 to-slate-100 flex flex-col items-center justify-center p-4 text-center">
          <ImageIcon className="w-8 h-8 text-teal-600 mb-2" />
          <span className="text-sm font-bold text-slate-800">{domain.title}</span>
        </div>
      )}
      {domain.imageCaption && (
        <figcaption className="px-3.5 py-2.5 text-[calc(0.86rem*var(--font-scale,1))] text-slate-700 bg-white border-t border-slate-100 leading-relaxed font-medium">
          {domain.imageCaption}
        </figcaption>
      )}
    </figure>
  );
};

const StepBoxView: React.FC<{
  box: ChecklistStepBox;
  bgClass?: string;
  borderClass?: string;
  bulletClass?: string;
}> = ({
  box,
  bgClass = 'bg-slate-50',
  borderClass = 'border-slate-200/80',
  bulletClass = 'text-teal-600',
}) => (
  <div className={`${bgClass} border ${borderClass} rounded-xl p-3.5 md:p-4 mb-3`}>
    <h4 className="font-extrabold text-slate-950 mb-2.5 text-base leading-snug">
      {box.title}
    </h4>
    {box.intro && (
      <p className="text-slate-800 mb-3 text-[calc(0.96rem*var(--font-scale,1))] leading-[1.65]">
        {box.intro}
      </p>
    )}
    <ul className="space-y-2.5">
      {box.bullets.map((b, idx) => (
        <li
          key={idx}
          className="flex items-start gap-2 text-[calc(0.96rem*var(--font-scale,1))] text-slate-800 leading-[1.65]"
        >
          <span className={`${bulletClass} font-black shrink-0 mt-0.5`} aria-hidden="true">
            •
          </span>
          <div>
            {b.boldPrefix && (
              <strong className="font-extrabold text-slate-950">{b.boldPrefix} </strong>
            )}
            <span>{b.text}</span>
          </div>
        </li>
      ))}
    </ul>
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

  // Status ekspansi per domain (default: domain pertama terbuka)
  const [expandedDomains, setExpandedDomains] = useState<Record<DomainKey, boolean>>(() => ({
    procedure: true,
    risk: false,
    anesthesia: false,
    prep: false,
    postop: false,
    pain: false,
  }));

  const toggleExpand = (key: DomainKey) => {
    setExpandedDomains((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleExpandAll = () => {
    setExpandedDomains({
      procedure: true,
      risk: true,
      anesthesia: true,
      prep: true,
      postop: true,
      pain: true,
    });
  };

  const handleCollapseAll = () => {
    setExpandedDomains({
      procedure: false,
      risk: false,
      anesthesia: false,
      prep: false,
      postop: false,
      pain: false,
    });
  };

  return (
    <section>
      {/* Halodoc-Style Medical Hero Card (Clean, Full-Color Natural Photo) */}
      <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden mb-3.5 shadow-[0_2px_12px_rgba(0,0,0,0.05)]">
        <div className="relative h-40 md:h-44 w-full overflow-hidden bg-slate-100">
          <img
            src="/assets/banner_checklist_care.jpg"
            alt="Checklist Edukasi Pra-Bedah Perawat & Pasien"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
        </div>
        <div className="p-4 bg-gradient-to-b from-white to-[#f0fdfa]/60 border-t border-slate-100">
          <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#0d9488] mb-1">
            <span>Checklist Terstandar (Dawod et al., 2024)</span>
            <span className="text-slate-500 font-semibold">Tahap 2 / 3</span>
          </div>
          <h2 className="text-lg font-black text-slate-900 leading-snug">
            Checklist Edukasi Pra-Bedah
          </h2>
          <p className="text-[calc(0.95rem*var(--font-scale,1))] text-slate-700 leading-relaxed mt-1">
            6 Domain Konseling Utama untuk membantu kesiapan fisik, ketenangan pikiran, dan kenyamanan sebelum operasi.
          </p>
        </div>
      </div>

      {/* Progress Box with Quick Controls */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 mb-4 shadow-sm flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-base font-extrabold text-slate-900 leading-snug">
              Kemajuan Edukasi Pasien
            </div>
            <div className="text-[calc(0.92rem*var(--font-scale,1))] text-slate-600 leading-snug mt-0.5">
              {doneCount} dari {totalCount} Domain Ditandai Selesai
            </div>
          </div>
          <div className="text-right shrink-0">
            <span className="text-base font-black text-[#0d9488] tabular-nums">
              {pct}%
            </span>
          </div>
        </div>

        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200/60">
          <div
            className="h-full bg-gradient-to-r from-[#00629b] via-[#0d9488] to-[#10b981] transition-all duration-300 rounded-full"
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="flex items-center justify-between pt-1.5 border-t border-slate-100 gap-2 flex-wrap">
          <span className="text-slate-600 font-medium text-[calc(0.86rem*var(--font-scale,1))]">
            Ketuk kartu untuk membuka materi
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleExpandAll}
              className="px-3 py-1.5 rounded-lg text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 font-bold cursor-pointer transition-colors text-xs"
            >
              Buka Semua
            </button>
            <button
              type="button"
              onClick={handleCollapseAll}
              className="px-3 py-1.5 rounded-lg text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 font-bold cursor-pointer transition-colors text-xs"
            >
              Tutup Semua
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Expandable Domains List */}
      {CHECKLIST_DOMAINS.map((domain) => {
        const checked = Boolean(checklist[domain.key]);
        const isExpanded = Boolean(expandedDomains[domain.key]);
        const theme = DOMAIN_COLOR_THEMES[domain.key] || DOMAIN_COLOR_THEMES.procedure;

        return (
          <div
            key={domain.key}
            className={`overflow-hidden bg-white border rounded-2xl mb-3.5 shadow-sm transition-all duration-200 ${
              checked
                ? `${theme.checkedBorder} ${theme.checkedBg}`
                : 'border-slate-200/90 hover:border-slate-300'
            }`}
          >
            {/* Interactive Header: Generous Touch Target (Min-Height 68px) */}
            <div
              onClick={() => toggleExpand(domain.key)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  toggleExpand(domain.key);
                }
              }}
              className="w-full px-3.5 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer select-none active:bg-slate-50/80 transition-colors"
            >
              {/* Checkbox Touch Target (44x44px hit area) */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleDomain(domain.key);
                }}
                className={`w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center transition-all duration-150 cursor-pointer shrink-0 shadow-2xs ${
                  checked
                    ? 'bg-emerald-600 text-white ring-2 ring-emerald-200'
                    : 'bg-white border-2 border-slate-300 text-transparent hover:border-teal-500 hover:bg-teal-50/50'
                }`}
                title={checked ? 'Tandai belum selesai' : 'Tandai selesai'}
                aria-label={`Tandai ${domain.title}`}
              >
                <Check className={`w-6 h-6 stroke-[3] ${checked ? 'text-white' : 'opacity-0'}`} />
              </button>

              {/* Title & Clean Unboxed Metadata */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap text-xs font-bold mb-1">
                  <span className={theme.badgeText}>{domain.badge}</span>
                  <span className="text-slate-300" aria-hidden="true">·</span>
                  {checked ? (
                    <span className="text-emerald-700 font-extrabold">Selesai</span>
                  ) : (
                    <span className="text-slate-500 font-semibold">Belum selesai</span>
                  )}
                </div>
                <div className="text-base font-black text-slate-900 leading-snug">
                  {domain.title}
                </div>
              </div>

              {/* Chevron indicator rotating smoothly */}
              <div
                className={`w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 bg-slate-100/80 hover:bg-slate-200/80 shrink-0 transition-transform duration-300 ${
                  isExpanded ? 'rotate-180 bg-teal-50 text-teal-700' : ''
                }`}
              >
                <ChevronDown className="w-5 h-5 stroke-[2.5]" />
              </div>
            </div>

            {/* Accordion Body: Slides Downward Smoothly */}
            <div
              className={`grid transition-all duration-300 ease-in-out ${
                isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
              }`}
            >
              <div className="overflow-hidden">
                <div className="px-4 pb-4 pt-3 border-t border-slate-100">
                  {/* Visual Domain Illustration */}
                  <DomainVisualCard domain={domain} />

                  {/* Enlarged, Highly Readable Domain Description */}
                  <p className="text-base font-medium text-slate-800 leading-[1.68] mb-4">
                    {domain.description}
                  </p>

                  {domain.stepBoxes.map((box, idx) => (
                    <StepBoxView
                      key={idx}
                      box={box}
                      bgClass={theme.stepBoxBg}
                      borderClass={theme.stepBoxBorder}
                      bulletClass={theme.bulletDot}
                    />
                  ))}

                  {domain.afterActionStepBoxes?.map((box, idx) => (
                    <StepBoxView
                      key={`after-${idx}`}
                      box={box}
                      bgClass={theme.stepBoxBg}
                      borderClass={theme.stepBoxBorder}
                      bulletClass={theme.bulletDot}
                    />
                  ))}

                  {domain.reassurance && (
                    <div
                      className={`border rounded-xl px-4 py-3 text-[calc(0.95rem*var(--font-scale,1))] font-semibold leading-[1.65] mb-3.5 ${theme.reassuranceBg} ${theme.reassuranceText} ${theme.reassuranceBorder}`}
                    >
                      {domain.reassurance}
                    </div>
                  )}

                  {/* Bottom Touch-Friendly Completion Action Button (Min 48px height) */}
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => onToggleDomain(domain.key)}
                      className={`w-full min-h-[48px] py-2.5 px-4 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.99] shadow-xs ${
                        checked
                          ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : 'bg-gradient-to-r from-teal-600 to-[#00629b] hover:from-teal-700 hover:to-[#004c7a] text-white shadow-teal-700/20'
                      }`}
                    >
                      <Check className="w-4 h-4 stroke-[3]" />
                      <span>
                        {checked
                          ? 'Domain Sudah Selesai (Ketuk untuk Batal)'
                          : 'Tandai Domain Ini Telah Selesai'}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* Fitur Tambahan Relaksasi Napas Mandiri */}
      <div className="bg-gradient-to-br from-[#ffffff] via-[#f0fdfa] to-[#eff6ff] border border-teal-200 rounded-2xl p-4 mb-4 shadow-sm">
        <div className="flex items-center justify-between gap-2 text-xs font-bold text-teal-800 mb-1.5">
          <span>Fitur Tambahan Pasien</span>
          <span className="text-slate-500 font-semibold">Latihan Mandiri</span>
        </div>
        <div className="text-base font-black text-slate-950 leading-snug mb-1.5">
          Latihan Terapi Napas Dalam (Pola 4-2-6 Detik) &amp; Video Edukasi
        </div>
        <p className="text-[calc(0.95rem*var(--font-scale,1))] text-slate-700 leading-relaxed mb-3.5">
          Latihan relaksasi terpandu untuk membantu menurunkan ketegangan fisik dan menenangkan pikiran sebelum tindakan operasi.
        </p>
        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onOpenBreathing}
            className="w-full min-h-[48px] rounded-xl bg-gradient-to-r from-[#0d9488] to-[#059669] hover:from-[#0f766e] hover:to-[#047857] active:scale-[0.98] text-white text-sm font-bold px-4 py-3 flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-teal-700/20 transition-all"
          >
            <span className="text-base">🌬️</span>
            <span>Buka Panduan Napas Dalam (Pola 4-2-6)</span>
          </button>
          <button
            type="button"
            onClick={onOpenVideo}
            className="w-full min-h-[48px] rounded-xl bg-white border border-rose-300 hover:bg-rose-50 text-[#e11d48] text-sm font-bold px-4 py-3 flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-colors"
          >
            <span className="text-base">▶</span>
            <span>Tonton Video Edukasi Relaksasi</span>
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={onProceedToPosttest}
        className="w-full min-h-[52px] bg-gradient-to-r from-[#00629b] to-[#0d9488] hover:from-[#004c7a] hover:to-[#0f766e] active:scale-[0.98] text-white text-base font-black px-4 py-3 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-teal-800/25 transition-all cursor-pointer mt-3"
      >
        <span>Lanjut ke Posttest APAIS</span>
        <span className="text-base">➔</span>
      </button>
    </section>
  );
};
