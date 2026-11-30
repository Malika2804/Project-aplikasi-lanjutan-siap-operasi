import React from 'react';
import { Activity, ArrowDownRight, ArrowRight, ArrowUpRight, HeartHandshake, Wind, X } from 'lucide-react';
import { PatientSession } from '../types/models';
import { classifyAnxiety, classifyInfoNeed, toAnxietyPercent } from '../utils/apaisHelpers';

interface PatientResultSummaryDialogProps {
  open: boolean;
  session: PatientSession;
  onOpenBreathing?: () => void;
  onClose: () => void;
}

export const PatientResultSummaryDialog: React.FC<PatientResultSummaryDialogProps> = ({
  open,
  session,
  onOpenBreathing,
  onClose,
}) => {
  if (!open) return null;

  const pre = session.pre;
  const post = session.post;

  const preAnxietyClass = pre ? classifyAnxiety(pre.anxiety) : null;
  const postAnxietyClass = post ? classifyAnxiety(post.anxiety) : null;
  const preInfoClass = pre ? classifyInfoNeed(pre.info) : null;
  const postInfoClass = post ? classifyInfoNeed(post.info) : null;

  const hasBoth = Boolean(pre && post);
  const diffAnxiety = pre && post ? post.anxiety - pre.anxiety : null;

  return (
    <div
      className="fixed inset-0 z-[1060] bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="patient-result-summary-title"
    >
      <div className="bg-white rounded-3xl w-full max-w-[440px] max-h-[90vh] overflow-y-auto p-5 shadow-2xl border border-slate-200/80">
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-3.5 mb-4">
          <div className="min-w-0">
            <div className="text-xs font-bold text-[#0d9488] mb-1 flex items-center gap-1.5">
              <span>Evaluasi Kondisi Pasien</span>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <span className="font-mono text-slate-700 font-black">{session.code || '-'}</span>
            </div>
            <h3
              id="patient-result-summary-title"
              className="text-lg font-black text-slate-950 leading-snug"
            >
              Kesimpulan Pengukuran Kecemasan
            </h3>
            <p className="text-xs text-slate-600 mt-0.5 truncate">
              {session.surgery ? `Rencana Tindakan: ${session.surgery}` : 'Ringkasan Pengukuran Pretest & Posttest APAIS'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup ringkasan hasil"
            className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-slate-100 text-slate-700 flex items-center justify-center hover:bg-slate-200 cursor-pointer shrink-0 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Empty Guard */}
        {!pre && !post ? (
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-center mb-4">
            <Activity className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <div className="text-base font-extrabold text-slate-900 mb-1">
              Belum Ada Data Pengukuran
            </div>
            <p className="text-[calc(0.92rem*var(--font-scale,1))] text-slate-600 leading-relaxed">
              Silakan lengkapi kuesioner Pretest terlebih dahulu untuk melihat hasil kondisi kecemasan Anda.
            </p>
          </div>
        ) : (
          <>
            {/* Kesimpulan Utama Perubahan Kondisi */}
            {hasBoth && pre && post && diffAnxiety !== null && postAnxietyClass && (
              <div
                className={`rounded-2xl border p-4 mb-4 ${
                  diffAnxiety < 0
                    ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
                    : diffAnxiety === 0
                      ? 'bg-sky-50/80 border-sky-200 text-sky-950'
                      : 'bg-amber-50/85 border-amber-200 text-amber-950'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                      diffAnxiety < 0
                        ? 'bg-emerald-600 text-white'
                        : diffAnxiety === 0
                          ? 'bg-sky-600 text-white'
                          : 'bg-amber-600 text-white'
                    }`}
                  >
                    {diffAnxiety < 0 ? (
                      <ArrowDownRight className="w-5 h-5 stroke-[2.5]" />
                    ) : diffAnxiety === 0 ? (
                      <ArrowRight className="w-5 h-5 stroke-[2.5]" />
                    ) : (
                      <ArrowUpRight className="w-5 h-5 stroke-[2.5]" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-base font-black leading-snug mb-1">
                      {diffAnxiety < 0
                        ? `Kecemasan Menurun ${Math.abs(diffAnxiety)} Poin`
                        : diffAnxiety === 0
                          ? `Skor Kecemasan Tetap Stabil (${post.anxiety}/20)`
                          : `Skor Kecemasan Naik ${diffAnxiety} Poin`}
                    </div>
                    <p className="text-[calc(0.94rem*var(--font-scale,1))] leading-[1.6] font-medium opacity-95">
                      {diffAnxiety < 0
                        ? `Setelah mengikuti edukasi pra-bedah, kondisi Anda kini berada pada kategori "${postAnxietyClass.label}". ${postAnxietyClass.shortDesc}`
                        : diffAnxiety === 0
                          ? `Saat ini kondisi Anda berada pada kategori "${postAnxietyClass.label}". ${postAnxietyClass.shortDesc}`
                          : `Menjelang tindakan, kondisi Anda berada pada kategori "${postAnxietyClass.label}". Ini hal yang manusiawi—Anda dapat melakukan latihan napas dalam atau memanggil perawat bila butuh pendampingan.`}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Jika baru Pretest yang terisi */}
            {pre && !post && preAnxietyClass && (
              <div className={`rounded-2xl border p-4 mb-4 ${preAnxietyClass.bgClass} ${preAnxietyClass.borderClass}`}>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#00629b] text-white flex items-center justify-center shrink-0 mt-0.5">
                    <HeartHandshake className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className={`text-base font-black leading-snug mb-1 ${preAnxietyClass.textClass}`}>
                      Kondisi Awal: {preAnxietyClass.label}
                    </div>
                    <p className="text-[calc(0.94rem*var(--font-scale,1))] text-slate-800 leading-[1.6] font-medium">
                      {preAnxietyClass.shortDesc} Lanjutkan membaca checklist edukasi lalu isi Posttest untuk melihat perubahan skor kecemasan Anda.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Kartu Perbandingan Skor Pre vs Post */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              {/* Pretest Card */}
              <div className="bg-slate-50/70 border border-slate-200 rounded-2xl p-3.5 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-extrabold text-slate-600 mb-1">
                    Sebelum Edukasi (Pretest)
                  </div>
                  {pre && preAnxietyClass ? (
                    <>
                      <div className="flex items-baseline gap-1 my-1">
                        <span className="text-3xl font-black text-slate-950 tabular-nums leading-none">
                          {pre.anxiety}
                        </span>
                        <span className="text-xs font-bold text-slate-500 tabular-nums">/ 20</span>
                      </div>
                      <div className={`text-xs font-extrabold leading-snug mb-2 ${preAnxietyClass.textClass}`}>
                        {preAnxietyClass.label}
                      </div>
                      <div className="w-full h-2 bg-slate-200/80 rounded-full overflow-hidden mb-2.5">
                        <div
                          className={`h-full rounded-full ${preAnxietyClass.barClass}`}
                          style={{ width: `${toAnxietyPercent(pre.anxiety)}%` }}
                        />
                      </div>
                      <div className="pt-2 border-t border-slate-200/80 text-xs text-slate-700 leading-relaxed">
                        <div className="font-bold text-slate-800">
                          Butuh Info: <span className="tabular-nums font-black">{pre.info}/10</span>
                        </div>
                        <div className="text-slate-600">{preInfoClass?.label}</div>
                      </div>
                    </>
                  ) : (
                    <div className="text-xs text-slate-500 py-4">Belum diukur</div>
                  )}
                </div>
              </div>

              {/* Posttest Card */}
              <div
                className={`border rounded-2xl p-3.5 flex flex-col justify-between ${
                  post ? 'bg-white border-teal-200 shadow-xs' : 'bg-slate-50/50 border-slate-200 border-dashed'
                }`}
              >
                <div>
                  <div className="text-xs font-extrabold text-[#0d9488] mb-1">
                    Sesudah Edukasi (Posttest)
                  </div>
                  {post && postAnxietyClass ? (
                    <>
                      <div className="flex items-baseline gap-1 my-1">
                        <span className="text-3xl font-black text-slate-950 tabular-nums leading-none">
                          {post.anxiety}
                        </span>
                        <span className="text-xs font-bold text-slate-500 tabular-nums">/ 20</span>
                      </div>
                      <div className={`text-xs font-extrabold leading-snug mb-2 ${postAnxietyClass.textClass}`}>
                        {postAnxietyClass.label}
                      </div>
                      <div className="w-full h-2 bg-slate-200/80 rounded-full overflow-hidden mb-2.5">
                        <div
                          className={`h-full rounded-full ${postAnxietyClass.barClass}`}
                          style={{ width: `${toAnxietyPercent(post.anxiety)}%` }}
                        />
                      </div>
                      <div className="pt-2 border-t border-slate-200/80 text-xs text-slate-700 leading-relaxed">
                        <div className="font-bold text-slate-800">
                          Butuh Info: <span className="tabular-nums font-black">{post.info}/10</span>
                        </div>
                        <div className="text-slate-600">{postInfoClass?.label}</div>
                      </div>
                    </>
                  ) : (
                    <div className="py-3">
                      <div className="text-sm font-extrabold text-slate-700 mb-1">Menunggu Posttest</div>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        Skor sesudah edukasi akan muncul otomatis setelah Posttest selesai diisi.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Rincian Penjelasan Kebutuhan Informasi */}
            {(postInfoClass || preInfoClass) && (
              <div className="bg-slate-50 border border-slate-200/90 rounded-2xl p-3.5 mb-4">
                <div className="text-sm font-extrabold text-slate-900 mb-1">
                  Pemahaman &amp; Kebutuhan Informasi
                </div>
                <p className="text-[calc(0.92rem*var(--font-scale,1))] text-slate-700 leading-[1.6]">
                  {(postInfoClass ?? preInfoClass)?.detail}
                </p>
                {pre && post && (
                  <div className="text-xs text-slate-600 mt-2 pt-2 border-t border-slate-200/80 flex items-center gap-1.5 flex-wrap tabular-nums">
                    <span>Skor Info Pretest: <strong className="text-slate-900">{pre.info}/10</strong></span>
                    <span aria-hidden="true">·</span>
                    <span>Skor Info Posttest: <strong className="text-slate-900">{post.info}/10</strong></span>
                  </div>
                )}
              </div>
            )}

            {/* Panduan Kategori Skor Kecemasan (Ringkas & Bersih) */}
            <div className="border-t border-slate-200 pt-3 mb-4">
              <div className="text-xs font-extrabold text-slate-700 mb-1.5">
                Panduan Rentang Skor Kecemasan APAIS (4–20):
              </div>
              <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-slate-600 tabular-nums">
                <div><strong className="text-emerald-700">4–6</strong> : Tenang / Tidak Cemas</div>
                <div><strong className="text-teal-700">7–10</strong> : Kecemasan Ringan</div>
                <div><strong className="text-amber-700">11–13</strong> : Kecemasan Sedang</div>
                <div><strong className="text-rose-700">14–20</strong> : Kecemasan Berat</div>
              </div>
            </div>
          </>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col gap-2.5">
          {onOpenBreathing && (
            <button
              type="button"
              onClick={onOpenBreathing}
              className="w-full min-h-[48px] rounded-xl bg-teal-50 hover:bg-teal-100 border border-teal-200 text-teal-900 text-sm font-extrabold px-4 py-2.5 flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Wind className="w-4 h-4 text-teal-700" />
              <span>Latihan Napas Dalam (Pola 4-2-6)</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[48px] bg-gradient-to-r from-[#00629b] to-[#0d9488] hover:from-[#004c7a] hover:to-[#0f766e] active:scale-[0.98] text-white text-sm font-black px-4 py-3 rounded-xl cursor-pointer shadow-md shadow-teal-700/20 transition-all"
          >
            Tutup &amp; Mengerti
          </button>
        </div>
      </div>
    </div>
  );
};
