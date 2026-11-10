import {
  DEFAULT_GOOGLE_SHEET_WEB_APP_URL,
  DEFAULT_NETLIFY_QR_URL,
  DEFAULT_RELAXATION_VIDEO_URL,
} from '../data/checklistData';
import {
  createEmptyChecklist,
  DOMAIN_KEYS,
  EvaluationStage,
  PatientSession,
} from '../types/models';

export const SESSIONS_STORAGE_KEY = 'siap_operasi_sessions_v2';
export const SHEETS_WEBHOOK_STORAGE_KEY = 'siap_operasi_sheets_webhook_url';
export const VIDEO_STORAGE_KEY = 'siap_operasi_video_relaxation_v2';
export const QR_URL_STORAGE_KEY = 'siap_operasi_qr_net_url_v1';

export function normalizeVideoUrl(rawUrl: string, fallback = DEFAULT_RELAXATION_VIDEO_URL): string {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return fallback;
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

export function normalizeQrWebUrl(rawUrl: string, fallback = DEFAULT_NETLIFY_QR_URL): string {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return fallback;
  let candidate: string;
  if (/^https?:\/\//i.test(trimmed)) {
    candidate = trimmed;
  } else if (
    /^localhost(:\d+)?(\/.*)?$/i.test(trimmed) ||
    /^\d{1,3}(\.\d{1,3}){3}(:\d+)?(\/.*)?$/.test(trimmed)
  ) {
    candidate = `http://${trimmed}`;
  } else if (!trimmed.includes('.') && !trimmed.includes(':') && !trimmed.includes('/')) {
    candidate = `https://${trimmed.toLowerCase()}.netlify.app`;
  } else {
    candidate = `https://${trimmed}`;
  }
  candidate = candidate.replace(/\/index\.html$/i, '');
  if (/^https?:\/\/[^/]+\/$/i.test(candidate)) {
    candidate = candidate.slice(0, -1);
  }
  return candidate;
}

export function getDefaultQrWebUrl(): string {
  try {
    if (
      typeof window !== 'undefined' &&
      window.location &&
      (window.location.protocol === 'http:' || window.location.protocol === 'https:')
    ) {
      const host = String(window.location.hostname || '').toLowerCase();
      if (host.includes('.netlify.app') || host.includes('.netlify.live')) {
        const cleanPath = (window.location.pathname || '').replace(/\/index\.html$/i, '');
        const combined = window.location.origin + (cleanPath === '/' ? '' : cleanPath);
        return normalizeQrWebUrl(combined, DEFAULT_NETLIFY_QR_URL);
      }
    }
  } catch {
    // ignore storage/location errors
  }
  return DEFAULT_NETLIFY_QR_URL;
}

export function getActiveQrWebUrl(): string {
  try {
    const saved = localStorage.getItem(QR_URL_STORAGE_KEY);
    if (saved && saved.trim()) {
      return normalizeQrWebUrl(saved, getDefaultQrWebUrl());
    }
  } catch {
    // ignore
  }
  return getDefaultQrWebUrl();
}

export function saveActiveQrWebUrl(rawUrl: string): string {
  const normalized = normalizeQrWebUrl(rawUrl, getDefaultQrWebUrl());
  try {
    localStorage.setItem(QR_URL_STORAGE_KEY, normalized);
  } catch {
    // ignore
  }
  return normalized;
}

export function resetActiveQrWebUrl(): string {
  try {
    localStorage.removeItem(QR_URL_STORAGE_KEY);
  } catch {
    // ignore
  }
  return getDefaultQrWebUrl();
}

export function getActiveSheetsWebAppUrl(): string {
  try {
    const saved = localStorage.getItem(SHEETS_WEBHOOK_STORAGE_KEY);
    if (saved !== null) {
      return saved.trim();
    }
  } catch {
    // ignore
  }
  return DEFAULT_GOOGLE_SHEET_WEB_APP_URL;
}

export function saveActiveSheetsWebAppUrl(url: string): string {
  const trimmed = String(url || '').trim();
  try {
    if (!trimmed) {
      localStorage.setItem(SHEETS_WEBHOOK_STORAGE_KEY, '');
      return '';
    }
    localStorage.setItem(SHEETS_WEBHOOK_STORAGE_KEY, trimmed);
  } catch {
    // ignore
  }
  return trimmed;
}

export function resetActiveSheetsWebAppUrl(): string {
  try {
    localStorage.removeItem(SHEETS_WEBHOOK_STORAGE_KEY);
  } catch {
    // ignore
  }
  return DEFAULT_GOOGLE_SHEET_WEB_APP_URL;
}

export function isValidSheetsWebAppUrl(url: string): boolean {
  const clean = String(url || '').trim();
  return clean.includes('script.google.com') && !clean.includes('...');
}

export function getRelaxationVideoUrl(): string {
  try {
    const raw = localStorage.getItem(VIDEO_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { pain?: string };
      if (parsed && parsed.pain) {
        return normalizeVideoUrl(parsed.pain, DEFAULT_RELAXATION_VIDEO_URL);
      }
    }
  } catch {
    // ignore
  }
  return DEFAULT_RELAXATION_VIDEO_URL;
}

export function saveRelaxationVideoUrl(rawUrl: string): string {
  const normalized = normalizeVideoUrl(rawUrl, DEFAULT_RELAXATION_VIDEO_URL);
  try {
    localStorage.setItem(VIDEO_STORAGE_KEY, JSON.stringify({ pain: normalized }));
  } catch {
    // ignore
  }
  return normalized;
}

export function resetRelaxationVideoUrl(): string {
  try {
    localStorage.removeItem(VIDEO_STORAGE_KEY);
  } catch {
    // ignore
  }
  return DEFAULT_RELAXATION_VIDEO_URL;
}

export function loadAllSessions(): PatientSession[] {
  try {
    const raw = localStorage.getItem(SESSIONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => {
      const checklist = createEmptyChecklist();
      if (item && typeof item.checklist === 'object' && item.checklist !== null) {
        for (const k of DOMAIN_KEYS) {
          checklist[k] = Boolean(item.checklist[k]);
        }
      }
      const submittedStages: Record<EvaluationStage, boolean> = {
        pretest: Boolean(item.submittedStages?.pretest || item.pretestDone),
        posttest: Boolean(item.submittedStages?.posttest || item.posttestDone),
      };
      return {
        id: Number(item.id) || Date.now(),
        code: String(item.code || ''),
        group: item.group === 'Kontrol' ? 'Kontrol' : 'Intervensi',
        age: String(item.age || ''),
        gender: String(item.gender || ''),
        education: String(item.education || ''),
        surgery: String(item.surgery || ''),
        profileDone: Boolean(item.profileDone),
        pretestDone: Boolean(item.pretestDone),
        posttestDone: Boolean(item.posttestDone),
        checklist,
        pre: item.pre || null,
        post: item.post || null,
        stage: item.stage === 'posttest' ? 'posttest' : 'pretest',
        submittedStages,
      } satisfies PatientSession;
    });
  } catch {
    return [];
  }
}

export function saveAllSessions(sessions: PatientSession[]): void {
  try {
    localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(sessions));
  } catch {
    // ignore
  }
}

export function upsertSession(
  sessions: PatientSession[],
  session: PatientSession
): PatientSession[] {
  const snapshot: PatientSession = JSON.parse(JSON.stringify(session));
  const idx = sessions.findIndex((s) => s.id === snapshot.id);
  const next = idx >= 0 ? sessions.map((s, i) => (i === idx ? snapshot : s)) : [...sessions, snapshot];
  saveAllSessions(next);
  return next;
}

export function removeSessionById(sessions: PatientSession[], id: number): PatientSession[] {
  const next = sessions.filter((s) => s.id !== id);
  saveAllSessions(next);
  return next;
}

export function clearStoredSessions(): void {
  try {
    localStorage.removeItem(SESSIONS_STORAGE_KEY);
  } catch {
    // ignore
  }
}
