export type AppMode = 'intervensi' | 'kontrol';
export type GroupLabel = 'Intervensi' | 'Kontrol';
export type EvaluationStage = 'pretest' | 'posttest';
export type AppTab = 'profile' | 'checklist' | 'evaluation' | 'infohub';

export type DomainKey =
  | 'procedure'
  | 'risk'
  | 'anesthesia'
  | 'prep'
  | 'postop'
  | 'pain';

export const DOMAIN_KEYS: DomainKey[] = [
  'procedure',
  'risk',
  'anesthesia',
  'prep',
  'postop',
  'pain',
];

export interface ApaisMeasurement {
  answers: [number, number, number, number, number, number];
  anxiety: number; // Item 1 + 2 + 4 + 5 (Rentang 4 - 20)
  info: number; // Item 3 + 6 (Rentang 2 - 10)
  time: string;
}

export interface PatientSession {
  id: number;
  code: string;
  group: GroupLabel;
  age: string;
  gender: string;
  education: string;
  surgery: string;
  profileDone: boolean;
  pretestDone: boolean;
  posttestDone: boolean;
  checklist: Record<DomainKey, boolean>;
  pre: ApaisMeasurement | null;
  post: ApaisMeasurement | null;
  stage: EvaluationStage;
  submittedStages?: Record<EvaluationStage, boolean>;
}

export interface ChecklistStepBullet {
  boldPrefix?: string;
  text: string;
}

export interface ChecklistStepBox {
  title: string;
  intro?: string;
  bullets: ChecklistStepBullet[];
}

export interface ChecklistDomain {
  key: DomainKey;
  badge: string;
  title: string;
  description: string;
  stepBoxes: ChecklistStepBox[];
  afterActionStepBoxes?: ChecklistStepBox[];
  reassurance?: string;
}

export interface ApaisQuestionItem {
  number: 1 | 2 | 3 | 4 | 5 | 6;
  question: string;
  isInfoNeed: boolean;
}

export enum FontScalePresetId {
  Small = 'small',
  Normal = 'normal',
  Large = 'large',
  ExtraLarge = 'xlarge',
}

export interface FontScalePreset {
  id: FontScalePresetId;
  scale: number;
  label: string;
}

export const FONT_SCALE_PRESETS: FontScalePreset[] = [
  { id: FontScalePresetId.Small, scale: 0.9, label: 'Ukuran Huruf: Kecil (90%)' },
  { id: FontScalePresetId.Normal, scale: 1.0, label: 'Ukuran Huruf: Normal (100%)' },
  { id: FontScalePresetId.Large, scale: 1.15, label: 'Ukuran Huruf: Besar (115%)' },
  { id: FontScalePresetId.ExtraLarge, scale: 1.3, label: 'Ukuran Huruf: Sangat Besar (130%)' },
];

export enum ProtectedMenuTarget {
  Video = 'video',
  QrUrl = 'qr_url',
  Research = 'research',
}

export interface EvaluationSyncStatus {
  state: 'idle' | 'loading' | 'success' | 'error';
  message: string;
}

export function createEmptyChecklist(): Record<DomainKey, boolean> {
  return {
    procedure: false,
    risk: false,
    anesthesia: false,
    prep: false,
    postop: false,
    pain: false,
  };
}

export function createNewSession(mode: AppMode): PatientSession {
  return {
    id: Date.now(),
    code: '',
    group: mode === 'kontrol' ? 'Kontrol' : 'Intervensi',
    age: '',
    gender: '',
    education: '',
    surgery: '',
    profileDone: false,
    pretestDone: false,
    posttestDone: false,
    checklist: createEmptyChecklist(),
    pre: null,
    post: null,
    stage: 'pretest',
    submittedStages: {
      pretest: false,
      posttest: false,
    },
  };
}

export function countCompletedDomains(checklist: Record<DomainKey, boolean>): number {
  return DOMAIN_KEYS.filter((k) => Boolean(checklist[k])).length;
}
