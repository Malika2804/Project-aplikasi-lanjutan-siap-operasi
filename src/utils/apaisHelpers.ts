import { PatientSession } from '../types/models';

export interface AnxietyClassification {
  label: string;
  shortDesc: string;
  textClass: string;
  bgClass: string;
  borderClass: string;
  barClass: string;
}

export interface InfoNeedClassification {
  label: string;
  detail: string;
}

export function calculateApaisScores(
  answers: readonly [number, number, number, number, number, number]
): { anxiety: number; info: number } {
  const anxiety = answers[0] + answers[1] + answers[3] + answers[4];
  const info = answers[2] + answers[5];
  return { anxiety, info };
}

export function classifyAnxiety(score: number): AnxietyClassification {
  if (score <= 6) {
    return {
      label: 'Tidak Cemas (Tenang)',
      shortDesc: 'Kondisi mental Anda tergolong sangat tenang dan siap menghadapi tindakan operasi.',
      textClass: 'text-emerald-800',
      bgClass: 'bg-emerald-50/80',
      borderClass: 'border-emerald-200',
      barClass: 'bg-emerald-500',
    };
  }
  if (score <= 10) {
    return {
      label: 'Kecemasan Ringan',
      shortDesc: 'Rasa khawatir Anda tergolong ringan dan merupakan reaksi wajar menjelang tindakan.',
      textClass: 'text-teal-800',
      bgClass: 'bg-teal-50/80',
      borderClass: 'border-teal-200',
      barClass: 'bg-teal-500',
    };
  }
  if (score <= 13) {
    return {
      label: 'Kecemasan Sedang',
      shortDesc:
        'Kecemasan Anda berada pada tingkat sedang. Latihan napas dalam dan berdiskusi dengan perawat dapat membantu menenangkan diri.',
      textClass: 'text-amber-900',
      bgClass: 'bg-amber-50/85',
      borderClass: 'border-amber-200',
      barClass: 'bg-amber-500',
    };
  }
  return {
    label: 'Kecemasan Berat',
    shortDesc:
      'Kecemasan Anda tergolong tinggi. Kami sangat menganjurkan latihan napas 4-2-6 serta pendampingan langsung dari perawat/dokter anestesi.',
    textClass: 'text-rose-900',
    bgClass: 'bg-rose-50/85',
    borderClass: 'border-rose-200',
    barClass: 'bg-rose-500',
  };
}

export function classifyInfoNeed(score: number): InfoNeedClassification {
  if (score <= 4) {
    return {
      label: 'Rendah (Sudah Cukup)',
      detail: 'Informasi yang Anda ketahui mengenai prosedur dan pembiusan sudah memadai.',
    };
  }
  if (score <= 7) {
    return {
      label: 'Sedang',
      detail: 'Anda masih memerlukan beberapa informasi tambahan seputar tindakan operasi.',
    };
  }
  return {
    label: 'Tinggi',
    detail: 'Anda membutuhkan penjelasan lebih lengkap dari tim dokter/perawat mengenai jalannya tindakan.',
  };
}

export function toAnxietyPercent(score: number): number {
  return Math.max(8, Math.min(100, Math.round(((score - 4) / 16) * 100)));
}

export function formatAnxietyStatusSummary(session: PatientSession): string {
  const preAnxiety = session.pre?.anxiety;
  const postAnxiety = session.post?.anxiety;

  if (preAnxiety !== undefined && postAnxiety !== undefined) {
    const diff = postAnxiety - preAnxiety;
    const trend =
      diff < 0 ? `Turun ${Math.abs(diff)} poin` : diff === 0 ? 'Skor stabil' : `Naik ${diff} poin`;
    return `Pretest: ${preAnxiety}/20 · Posttest: ${postAnxiety}/20 · ${trend}`;
  }
  if (preAnxiety !== undefined) {
    return `Pretest: ${preAnxiety}/20 · Menunggu hasil Posttest`;
  }
  return 'Belum ada pengukuran Pretest & Posttest';
}
