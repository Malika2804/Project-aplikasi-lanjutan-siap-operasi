import {
  DEFAULT_GOOGLE_SHEET_WEB_APP_URL,
  DEFAULT_NETLIFY_QR_URL,
  DEFAULT_RELAXATION_VIDEO_URL,
} from '../data/checklistData';
import {
  ApaisMeasurement,
  createEmptyChecklist,
  DOMAIN_KEYS,
  EvaluationStage,
  PatientSession,
} from '../types/models';
import { calculateApaisScores } from '../utils/apaisHelpers';

export const SESSIONS_STORAGE_KEY = 'siap_operasi_sessions_v2';
export const SUBMITTED_CODES_STORAGE_KEY = 'siap_operasi_submitted_codes_v1';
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
      const normalized = normalizeQrWebUrl(saved, getDefaultQrWebUrl());
      if (normalized.toLowerCase() === 'https://resplendent-zuccutto-9a64ae.netlify.app') {
        localStorage.removeItem(QR_URL_STORAGE_KEY);
        return getDefaultQrWebUrl();
      }
      return normalized;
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
      if (parsed && parsed.pain && !parsed.pain.includes('TPIEEQtAUjg')) {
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

    const byKey = new Map<string, PatientSession>();
    for (const item of parsed) {
      const sanitized = sanitizeSession(item, 'Intervensi');
      if (!sanitized) continue;
      const dedupeKey = sanitized.code
        ? `code:${sanitized.code.toUpperCase()}`
        : `id:${sanitized.id}`;
      const existing = byKey.get(dedupeKey);
      if (!existing) {
        byKey.set(dedupeKey, sanitized);
      } else {
        // Pertahankan sesi yang datanya lebih lengkap atau lebih baru
        const existingScore = (existing.pre ? 1 : 0) + (existing.post ? 2 : 0);
        const nextScore = (sanitized.pre ? 1 : 0) + (sanitized.post ? 2 : 0);
        if (nextScore > existingScore || (nextScore === existingScore && sanitized.id >= existing.id)) {
          byKey.set(dedupeKey, sanitized);
        }
      }
    }
    return Array.from(byKey.values());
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
  const normalizedCode = snapshot.code.trim().toUpperCase();
  snapshot.code = normalizedCode;

  const idx = sessions.findIndex(
    (s) => s.id === snapshot.id || (normalizedCode !== '' && s.code.trim().toUpperCase() === normalizedCode)
  );
  const next = idx >= 0 ? sessions.map((s, i) => (i === idx ? snapshot : s)) : [...sessions, snapshot];
  saveAllSessions(next);
  if (normalizedCode) {
    addSubmittedCode(normalizedCode);
  }
  return next;
}

export function removeSessionById(sessions: PatientSession[], id: number): PatientSession[] {
  const target = sessions.find((s) => s.id === id);
  const next = sessions.filter((s) => s.id !== id);
  saveAllSessions(next);
  if (target?.code && !next.some((s) => s.code === target.code)) {
    removeSubmittedCode(target.code);
  }
  return next;
}

export function clearStoredSessions(): void {
  try {
    localStorage.removeItem(SESSIONS_STORAGE_KEY);
    localStorage.removeItem(SUBMITTED_CODES_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function loadSubmittedCodes(sessions: PatientSession[] = []): string[] {
  const codeSet = new Set<string>();
  try {
    const raw = localStorage.getItem(SUBMITTED_CODES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          const clean = String(item || '').trim().toUpperCase();
          if (/^[IK]-\d{3}$/.test(clean)) {
            codeSet.add(clean);
          }
        }
      }
    }
  } catch {
    // ignore
  }

  for (const s of sessions) {
    const clean = String(s.code || '').trim().toUpperCase();
    if (/^[IK]-\d{3}$/.test(clean)) {
      codeSet.add(clean);
    }
  }

  return Array.from(codeSet).sort();
}

export function addSubmittedCode(code: string): string[] {
  const clean = String(code || '').trim().toUpperCase();
  const current = new Set(loadSubmittedCodes());
  if (/^[IK]-\d{3}$/.test(clean)) {
    current.add(clean);
    try {
      localStorage.setItem(SUBMITTED_CODES_STORAGE_KEY, JSON.stringify(Array.from(current).sort()));
    } catch {
      // ignore
    }
  }
  return Array.from(current).sort();
}

export function removeSubmittedCode(code: string): string[] {
  const clean = String(code || '').trim().toUpperCase();
  const current = new Set(loadSubmittedCodes());
  if (current.delete(clean)) {
    try {
      localStorage.setItem(SUBMITTED_CODES_STORAGE_KEY, JSON.stringify(Array.from(current).sort()));
    } catch {
      // ignore
    }
  }
  return Array.from(current).sort();
}

export interface ProfileDraftFields {
  code: string;
  age: string;
  gender: string;
  education: string;
  surgery: string;
}

export interface ActiveWorkspaceState {
  session: PatientSession;
  activeTab: 'profile' | 'checklist' | 'evaluation' | 'infohub';
  fontIndex: number;
  kontrolWaitingForPosttest: boolean;
  evalDraftAnswers: (number | null)[];
  profileDraft: ProfileDraftFields;
}

const ACTIVE_WORKSPACE_KEY_PREFIX = 'siap_operasi_active_workspace_v1_';

function sanitizeMeasurement(raw: unknown): ApaisMeasurement | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (!Array.isArray(obj.answers) || obj.answers.length !== 6) return null;

  const parsedAnswers: number[] = [];
  for (const val of obj.answers) {
    const num = Number(val);
    if (!Number.isInteger(num) || num < 1 || num > 5) {
      return null;
    }
    parsedAnswers.push(num);
  }

  const tuple = parsedAnswers as [number, number, number, number, number, number];
  const { anxiety, info } = calculateApaisScores(tuple);
  return {
    answers: tuple,
    anxiety,
    info,
    time: String(obj.time || ''),
  };
}

function sanitizeSession(item: unknown, fallbackGroup: 'Intervensi' | 'Kontrol'): PatientSession | null {
  if (!item || typeof item !== 'object') return null;
  const raw = item as Record<string, unknown>;
  const checklist = createEmptyChecklist();
  if (raw.checklist && typeof raw.checklist === 'object' && raw.checklist !== null) {
    const rawChecklist = raw.checklist as Record<string, unknown>;
    for (const k of DOMAIN_KEYS) {
      checklist[k] = Boolean(rawChecklist[k]);
    }
  }

  const pre = sanitizeMeasurement(raw.pre);
  const post = sanitizeMeasurement(raw.post);
  const pretestDone = Boolean(pre);
  const posttestDone = Boolean(post);

  const rawSubmitted =
    raw.submittedStages && typeof raw.submittedStages === 'object' && raw.submittedStages !== null
      ? (raw.submittedStages as Record<string, unknown>)
      : {};

  const submittedStages: Record<EvaluationStage, boolean> = {
    pretest: Boolean(rawSubmitted.pretest || pretestDone),
    posttest: Boolean(rawSubmitted.posttest || posttestDone),
  };

  const ageNum = parseInt(String(raw.age || ''), 10);
  const cleanAge = Number.isFinite(ageNum) && ageNum > 0 ? String(ageNum) : String(raw.age || '').trim();

  return {
    id: Number(raw.id) || Date.now(),
    code: String(raw.code || '').trim().toUpperCase(),
    group: raw.group === 'Kontrol' ? 'Kontrol' : raw.group === 'Intervensi' ? 'Intervensi' : fallbackGroup,
    age: cleanAge,
    gender: String(raw.gender || '').trim(),
    education: String(raw.education || '').trim(),
    surgery: String(raw.surgery || '').trim(),
    profileDone: Boolean(raw.profileDone),
    pretestDone,
    posttestDone,
    checklist,
    pre,
    post,
    stage: raw.stage === 'posttest' ? 'posttest' : 'pretest',
    submittedStages,
  };
}

export function loadActiveWorkspace(appMode: 'intervensi' | 'kontrol'): ActiveWorkspaceState | null {
  try {
    const raw = localStorage.getItem(`${ACTIVE_WORKSPACE_KEY_PREFIX}${appMode}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const fallbackGroup = appMode === 'kontrol' ? 'Kontrol' : 'Intervensi';
    const session = sanitizeSession(parsed.session, fallbackGroup);
    if (!session) return null;

    const rawTab = String(parsed.activeTab || 'profile');
    let activeTab: ActiveWorkspaceState['activeTab'] =
      rawTab === 'checklist' || rawTab === 'evaluation' || rawTab === 'infohub' ? rawTab : 'profile';

    if (appMode === 'kontrol' && (activeTab === 'checklist' || activeTab === 'infohub')) {
      activeTab = session.profileDone ? 'evaluation' : 'profile';
    }
    if (activeTab !== 'profile' && !session.profileDone) {
      activeTab = 'profile';
    }
    if ((activeTab === 'checklist' || activeTab === 'infohub') && !session.pretestDone) {
      activeTab = session.profileDone ? 'evaluation' : 'profile';
    }

    let kontrolWaitingForPosttest = Boolean(parsed.kontrolWaitingForPosttest);
    if (appMode === 'kontrol' && session.pretestDone && !session.posttestDone && session.stage === 'pretest') {
      kontrolWaitingForPosttest = true;
    }
    if (appMode === 'intervensi' && session.pretestDone && !session.posttestDone && session.stage === 'pretest' && activeTab === 'evaluation') {
      activeTab = 'checklist';
    }
    if (session.posttestDone && activeTab === 'evaluation') {
      activeTab = appMode === 'kontrol' ? 'profile' : 'infohub';
    }

    const fontIndexRaw = Number(parsed.fontIndex);
    const fontIndex = Number.isInteger(fontIndexRaw) && fontIndexRaw >= 0 && fontIndexRaw <= 3 ? fontIndexRaw : 1;

    const rawEval = Array.isArray(parsed.evalDraftAnswers) ? parsed.evalDraftAnswers : [];
    const evalDraftAnswers: (number | null)[] = Array.from({ length: 6 }, (_, i) => {
      const val = rawEval[i];
      return typeof val === 'number' && val >= 1 && val <= 5 ? val : null;
    });

    const rawProfile =
      parsed.profileDraft && typeof parsed.profileDraft === 'object'
        ? (parsed.profileDraft as Record<string, unknown>)
        : {};

    const profileDraft: ProfileDraftFields = {
      code: String(rawProfile.code ?? session.code ?? ''),
      age: String(rawProfile.age ?? session.age ?? ''),
      gender: String(rawProfile.gender ?? session.gender ?? ''),
      education: String(rawProfile.education ?? session.education ?? ''),
      surgery: String(rawProfile.surgery ?? session.surgery ?? ''),
    };

    return {
      session,
      activeTab,
      fontIndex,
      kontrolWaitingForPosttest,
      evalDraftAnswers,
      profileDraft,
    };
  } catch {
    return null;
  }
}

export function saveActiveWorkspace(
  appMode: 'intervensi' | 'kontrol',
  state: ActiveWorkspaceState
): void {
  try {
    localStorage.setItem(`${ACTIVE_WORKSPACE_KEY_PREFIX}${appMode}`, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function clearActiveWorkspace(appMode: 'intervensi' | 'kontrol'): void {
  try {
    localStorage.removeItem(`${ACTIVE_WORKSPACE_KEY_PREFIX}${appMode}`);
  } catch {
    // ignore
  }
}

