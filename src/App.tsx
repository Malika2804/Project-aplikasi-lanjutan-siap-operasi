import React, { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  CheckSquare,
  CloudUpload,
  Lightbulb,
  QrCode,
  User,
  Video,
} from 'lucide-react';
import { AccessibilityFontControlBar } from './components/AccessibilityFontControlBar';
import { BreathingExerciseDialog } from './components/BreathingExerciseDialog';
import { ConfirmDialog } from './components/ConfirmDialog';
import { QrAccessDialog } from './components/QrAccessDialog';
import { QrUrlSettingsDialog } from './components/QrUrlSettingsDialog';
import { ResearchDataDialog } from './components/ResearchDataDialog';
import { ProtectedAuthTarget, StaffPasswordDialog } from './components/StaffPasswordDialog';
import { ToastBanner, ToastMessage } from './components/ToastBanner';
import { VideoSettingsDialog } from './components/VideoSettingsDialog';
import { YouTubeVideoDialog } from './components/YouTubeVideoDialog';
import { ChecklistScreen } from './screens/ChecklistScreen';
import { EvaluationScreen } from './screens/EvaluationScreen';
import { InfoHubScreen } from './screens/InfoHubScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import {
  getWibRealtimeString,
  sendStageToGoogleSheets,
} from './services/googleSheetsSyncService';
import {
  clearStoredSessions,
  getActiveQrWebUrl,
  getActiveSheetsWebAppUrl,
  getRelaxationVideoUrl,
  loadAllSessions,
  removeSessionById,
  resetActiveQrWebUrl,
  resetActiveSheetsWebAppUrl,
  resetRelaxationVideoUrl,
  saveActiveQrWebUrl,
  saveActiveSheetsWebAppUrl,
  saveRelaxationVideoUrl,
  upsertSession,
} from './services/storageService';
import {
  ApaisMeasurement,
  AppMode,
  AppTab,
  countCompletedDomains,
  createNewSession,
  DOMAIN_KEYS,
  DomainKey,
  EvaluationStage,
  EvaluationSyncStatus,
  FONT_SCALE_PRESETS,
  PatientSession,
  ProtectedMenuTarget,
} from './types/models';

function detectInitialAppMode(): AppMode {
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get('mode') === 'kontrol' ? 'kontrol' : 'intervensi';
  } catch {
    return 'intervensi';
  }
}

function detectSocialInAppBrowser(): { active: boolean; isIOS: boolean } {
  try {
    const ua = navigator.userAgent || '';
    const isSocialInApp = /(FBAN|FBAV|Instagram|Line\/|WhatsApp|MicroMessenger|TikTok)/i.test(ua);
    const isIOS = /iPhone|iPad|iPod/i.test(ua);
    return { active: isSocialInApp, isIOS };
  } catch {
    return { active: false, isIOS: false };
  }
}

interface PendingConfirmState {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  variant?: 'primary' | 'danger';
  onConfirm: () => void;
}

export function App() {
  const [appMode] = useState<AppMode>(() => detectInitialAppMode());
  const [activeTab, setActiveTab] = useState<AppTab>('profile');
  const [fontIndex, setFontIndex] = useState<number>(1);

  const [allSessions, setAllSessions] = useState<PatientSession[]>(() => loadAllSessions());
  const [currentSession, setCurrentSession] = useState<PatientSession>(() =>
    createNewSession(detectInitialAppMode())
  );
  const [kontrolWaitingForPosttest, setKontrolWaitingForPosttest] = useState(false);

  const [evalSyncStatus, setEvalSyncStatus] = useState<EvaluationSyncStatus>({
    state: 'idle',
    message: '',
  });
  const [isSubmittingEval, setIsSubmittingEval] = useState(false);

  const [videoUrl, setVideoUrl] = useState<string>(() => getRelaxationVideoUrl());
  const [qrBaseUrl, setQrBaseUrl] = useState<string>(() => getActiveQrWebUrl());
  const [sheetsWebhookUrl, setSheetsWebhookUrl] = useState<string>(() =>
    getActiveSheetsWebAppUrl()
  );

  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [pendingProtectedTarget, setPendingProtectedTarget] =
    useState<ProtectedAuthTarget | null>(null);

  // Status pembukaan kunci QR di sesi saat ini
  const [unlockedIntervention, setUnlockedIntervention] = useState(false);
  const [unlockedControl, setUnlockedControl] = useState(false);

  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [videoSettingsOpen, setVideoSettingsOpen] = useState(false);
  const [breathingModalOpen, setBreathingModalOpen] = useState(false);
  const [researchModalOpen, setResearchModalOpen] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(() => {
    try {
      return new URLSearchParams(window.location.search).get('qr') === '1';
    } catch {
      return false;
    }
  });
  const [qrUrlSettingsOpen, setQrUrlSettingsOpen] = useState(false);
  const [confirmState, setConfirmState] = useState<PendingConfirmState | null>(null);

  const socialBrowser = detectSocialInAppBrowser();

  const notify = useCallback((type: 'success' | 'error' | 'info', text: string) => {
    setToast({ id: Date.now(), type, text });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    const preset = FONT_SCALE_PRESETS[fontIndex] ?? FONT_SCALE_PRESETS[1];
    document.documentElement.style.setProperty('--font-scale', String(preset.scale));
    document.documentElement.setAttribute('data-font-preset', preset.id);
  }, [fontIndex]);

  const showTab = (tab: AppTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openEvaluationStage = (stage: EvaluationStage, bypassWarnings = false) => {
    if (stage === 'posttest' && currentSession.posttestDone) {
      notify(
        'info',
        'Posttest untuk responden ini sudah tersimpan. Gunakan "Mulai Sesi Pasien Baru" untuk responden berikutnya.'
      );
      showTab('profile');
      return;
    }

    if (
      !bypassWarnings &&
      stage === 'posttest' &&
      appMode === 'intervensi' &&
      countCompletedDomains(currentSession.checklist) < DOMAIN_KEYS.length
    ) {
      const sisa = DOMAIN_KEYS.length - countCompletedDomains(currentSession.checklist);
      setConfirmState({
        title: 'Domain Belum Lengkap',
        message: `Masih ada ${sisa} domain yang belum ditandai selesai. Tetap lanjut ke posttest?`,
        confirmLabel: 'Tetap Lanjut Posttest',
        cancelLabel: 'Kembali ke Checklist',
        onConfirm: () => {
          setConfirmState(null);
          openEvaluationStage('posttest', true);
        },
      });
      return;
    }

    if (!bypassWarnings && stage === 'posttest' && appMode === 'kontrol') {
      setConfirmState({
        title: 'Konfirmasi Edukasi Standar',
        message: 'Pastikan edukasi standar oleh perawat sudah selesai. Lanjut ke posttest?',
        confirmLabel: 'Lanjut Posttest',
        cancelLabel: 'Belum Selesai',
        onConfirm: () => {
          setConfirmState(null);
          openEvaluationStage('posttest', true);
        },
      });
      return;
    }

    setCurrentSession((prev) => ({ ...prev, stage }));
    setKontrolWaitingForPosttest(false);
    setEvalSyncStatus({ state: 'idle', message: '' });
    showTab('evaluation');
  };

  const handleSwitchTab = (targetTab: AppTab) => {
    if (appMode === 'kontrol' && (targetTab === 'checklist' || targetTab === 'infohub')) {
      notify('info', 'Menu ini tidak tersedia pada alur pengisian ini.');
      return;
    }

    if (targetTab !== 'profile' && !currentSession.profileDone) {
      notify('error', 'Isi dan simpan data responden terlebih dahulu.');
      showTab('profile');
      return;
    }

    if ((targetTab === 'checklist' || targetTab === 'infohub') && !currentSession.pretestDone) {
      notify('error', 'Selesaikan pretest APAIS terlebih dahulu sebelum membuka menu ini.');
      openEvaluationStage('pretest', true);
      return;
    }

    if (targetTab === 'evaluation') {
      if (appMode === 'kontrol' && currentSession.pretestDone && !currentSession.posttestDone) {
        if (kontrolWaitingForPosttest) {
          showTab('evaluation');
          return;
        }
      }
      openEvaluationStage(currentSession.pretestDone ? 'posttest' : 'pretest');
      return;
    }

    showTab(targetTab);
  };

  const handleSaveProfile = (fields: {
    code: string;
    age: string;
    gender: string;
    education: string;
    surgery: string;
  }) => {
    const updated: PatientSession = {
      ...currentSession,
      code: fields.code,
      group: appMode === 'kontrol' ? 'Kontrol' : 'Intervensi',
      age: fields.age,
      gender: fields.gender,
      education: fields.education,
      surgery: fields.surgery,
      profileDone: true,
    };
    setCurrentSession(updated);

    if (updated.pretestDone) {
      setAllSessions((prev) => upsertSession(prev, updated));
      if (appMode === 'kontrol') {
        showTab('evaluation');
      } else {
        showTab('checklist');
      }
    } else {
      setCurrentSession({ ...updated, stage: 'pretest' });
      setKontrolWaitingForPosttest(false);
      setEvalSyncStatus({ state: 'idle', message: '' });
      showTab('evaluation');
    }
  };

  const handleRequestNewSession = () => {
    const inProgress = currentSession.profileDone && !currentSession.posttestDone;
    const message = inProgress
      ? 'Sesi responden ini belum selesai (posttest belum tersimpan). Tetap mulai sesi baru?'
      : 'Mulai sesi responden baru? Formulir akan dikosongkan.';

    setConfirmState({
      title: 'Mulai Sesi Pasien Baru',
      message,
      confirmLabel: 'Mulai Sesi Baru',
      cancelLabel: 'Batal',
      onConfirm: () => {
        setConfirmState(null);
        setCurrentSession(createNewSession(appMode));
        setKontrolWaitingForPosttest(false);
        setEvalSyncStatus({ state: 'idle', message: '' });
        showTab('profile');
        notify('info', 'Sesi responden baru siap diisi.');
      },
    });
  };

  const handleToggleDomain = (key: DomainKey) => {
    setCurrentSession((prev) => {
      const next: PatientSession = {
        ...prev,
        checklist: {
          ...prev.checklist,
          [key]: !prev.checklist[key],
        },
      };
      if (next.pretestDone) {
        setAllSessions((sessions) => upsertSession(sessions, next));
      }
      return next;
    });
  };

  const handleSubmitEvaluationStage = async (
    answers: [number, number, number, number, number, number]
  ) => {
    const stage = currentSession.stage;
    if (
      (stage === 'pretest' && currentSession.pretestDone) ||
      (stage === 'posttest' && currentSession.posttestDone)
    ) {
      setEvalSyncStatus({
        state: 'error',
        message: 'Tahap ini sudah tersimpan untuk responden ini.',
      });
      return;
    }

    // Perlindungan anti data ganda (client-side lock)
    if (currentSession.submittedStages?.[stage]) {
      setEvalSyncStatus({
        state: 'error',
        message: 'Tahap ini sudah pernah dikirim ke server. Data ganda dicegah.',
      });
      return;
    }

    const anxiety = answers[0] + answers[1] + answers[3] + answers[4];
    const info = answers[2] + answers[5];
    const measure: ApaisMeasurement = {
      answers,
      anxiety,
      info,
      time: getWibRealtimeString(),
    };

    const nextSubmittedStages = {
      ...(currentSession.submittedStages || { pretest: false, posttest: false }),
      [stage]: true,
    };

    const updatedSession: PatientSession =
      stage === 'pretest'
        ? {
            ...currentSession,
            pre: measure,
            pretestDone: true,
            submittedStages: nextSubmittedStages,
          }
        : {
            ...currentSession,
            post: measure,
            posttestDone: true,
            submittedStages: nextSubmittedStages,
          };

    setCurrentSession(updatedSession);
    setAllSessions((prev) => upsertSession(prev, updatedSession));

    setIsSubmittingEval(true);
    setEvalSyncStatus({
      state: 'loading',
      message: 'Menyimpan dan mengirim data ke Google Sheets...',
    });

    const result = await sendStageToGoogleSheets(updatedSession, stage, measure);

    setEvalSyncStatus({
      state: result.status === 'failed' ? 'error' : 'success',
      message: result.message,
    });

    const delayMs = result.status === 'local-only' ? 1100 : result.status === 'sent' ? 1400 : 2000;

    setTimeout(() => {
      setIsSubmittingEval(false);
      setEvalSyncStatus({ state: 'idle', message: '' });

      if (stage === 'pretest') {
        if (appMode === 'kontrol') {
          setKontrolWaitingForPosttest(true);
          showTab('evaluation');
        } else {
          showTab('checklist');
        }
      } else {
        if (appMode === 'kontrol') {
          notify(
            'success',
            `Data responden ${updatedSession.code} tersimpan. Tekan "Mulai Sesi Pasien Baru" untuk responden berikutnya.`
          );
          showTab('profile');
        } else {
          notify('success', `Posttest responden ${updatedSession.code} berhasil disimpan.`);
          showTab('infohub');
        }
      }
    }, delayMs);
  };

  const handleProtectedSuccess = (target: ProtectedAuthTarget) => {
    setPendingProtectedTarget(null);
    if (target === 'qr_intervention') {
      setUnlockedIntervention(true);
      notify('success', 'Akses diterima. QR Kelompok Intervensi terbuka.');
    } else if (target === 'qr_control') {
      setUnlockedControl(true);
      notify('success', 'Akses diterima. QR Kelompok Kontrol terbuka.');
    } else if (target === ProtectedMenuTarget.Video) {
      setVideoSettingsOpen(true);
    } else if (target === ProtectedMenuTarget.QrUrl) {
      setQrUrlSettingsOpen(true);
    } else if (target === ProtectedMenuTarget.Research) {
      setResearchModalOpen(true);
    }
  };

  const openSystemBrowserFromInApp = () => {
    const target = window.location.href;
    const ua = navigator.userAgent || '';
    if (/Android/i.test(ua) && /^https?:\/\//i.test(target)) {
      const clean = target.replace(/^https?:\/\//i, '');
      const scheme = /^https:/i.test(target) ? 'https' : 'http';
      window.location.href = `intent://${clean}#Intent;scheme=${scheme};package=com.android.chrome;end`;
    }
  };

  return (
    <div className="min-h-screen bg-slate-200 text-slate-800 flex justify-center">
      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

      <div className="w-full max-w-[460px] bg-white min-h-screen flex flex-col relative shadow-xl">
        {/* Sticky Top Header */}
        <div className="sticky top-0 z-50 bg-white/97 backdrop-blur-md border-b border-slate-200">
          <header className="px-3.5 pt-2.5 pb-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <div className="w-[34px] h-[34px] shrink-0 rounded-full bg-[#f0fdfa] text-[#0d9488] flex items-center justify-center">
                <CheckSquare className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h1 className="text-[15px] font-extrabold text-[#00629b] leading-tight truncate">
                  Siap Operasi
                </h1>
                <p className="text-[10.5px] text-slate-600 font-medium truncate">
                  Checklist Edukasi Pra-Bedah (diadaptasi dari Dawod et al., 2024)
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setQrModalOpen(true)}
                title="QR Code Akses"
                className="w-[38px] h-[38px] rounded-full bg-[#f0fdfa] border border-teal-200 text-[#0d9488] flex items-center justify-center cursor-pointer hover:bg-teal-100"
              >
                <QrCode className="w-[19px] h-[19px]" />
              </button>
              {appMode !== 'kontrol' && (
                <button
                  type="button"
                  onClick={() => setPendingProtectedTarget(ProtectedMenuTarget.Video)}
                  title="Pengaturan Video"
                  className="w-[38px] h-[38px] rounded-full bg-slate-50 border border-slate-200 text-[#00629b] flex items-center justify-center cursor-pointer hover:bg-slate-100"
                >
                  <Video className="w-[19px] h-[19px]" />
                </button>
              )}
              {/* Tombol Rekap Data Riset untuk Petugas (dilindungi password 042804, selalu aktif di kelompok kontrol & intervensi) */}
              <button
                type="button"
                onClick={() => setPendingProtectedTarget(ProtectedMenuTarget.Research)}
                title="Rekap Data Riset (Khusus Petugas)"
                className="relative w-[38px] h-[38px] rounded-full bg-[#eef8ff] border border-blue-200 text-[#00629b] flex items-center justify-center cursor-pointer hover:bg-blue-100 shadow-2xs"
              >
                <CloudUpload className="w-[19px] h-[19px]" />
                {allSessions.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-[#0d9488] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none">
                    {allSessions.length}
                  </span>
                )}
              </button>
            </div>
          </header>

          <AccessibilityFontControlBar fontIndex={fontIndex} onChangeIndex={setFontIndex} />

          {socialBrowser.active && (
            <div className="bg-[#f0fdfa] border-t border-teal-200 px-3.5 py-2 flex items-center justify-between gap-2.5">
              <span className="text-[11.5px] text-[#0f766e] font-semibold leading-snug">
                {socialBrowser.isIOS
                  ? 'Untuk pengalaman terbaik, ketuk ikon Safari di pojok layar untuk membuka langsung di Safari.'
                  : 'Buka halaman ini langsung di aplikasi Google Chrome.'}
              </span>
              {!socialBrowser.isIOS && (
                <button
                  type="button"
                  onClick={openSystemBrowserFromInApp}
                  className="bg-[#0d9488] text-white rounded-lg px-2.5 py-1.5 text-[11.5px] font-bold whitespace-nowrap cursor-pointer"
                >
                  Buka Chrome
                </button>
              )}
            </div>
          )}
        </div>

        {/* Main Content */}
        <main className="flex-1 px-3.5 pt-3 pb-32 overflow-y-auto">
          {activeTab === 'profile' && (
            <ProfileScreen
              appMode={appMode}
              session={currentSession}
              allSessions={allSessions}
              onSaveProfile={handleSaveProfile}
              onRequestNewSession={handleRequestNewSession}
              onOpenResearchData={() => setPendingProtectedTarget(ProtectedMenuTarget.Research)}
              onNotify={notify}
            />
          )}

          {activeTab === 'checklist' && appMode !== 'kontrol' && (
            <ChecklistScreen
              checklist={currentSession.checklist}
              onToggleDomain={handleToggleDomain}
              onOpenVideo={() => setVideoModalOpen(true)}
              onOpenBreathing={() => setBreathingModalOpen(true)}
              onProceedToPosttest={() => handleSwitchTab('evaluation')}
            />
          )}

          {activeTab === 'evaluation' && (
            <EvaluationScreen
              session={currentSession}
              stage={currentSession.stage}
              kontrolWaitingForPosttest={kontrolWaitingForPosttest}
              syncStatus={evalSyncStatus}
              isSubmitting={isSubmittingEval}
              onStartKontrolPosttest={() => openEvaluationStage('posttest')}
              onSubmitStage={handleSubmitEvaluationStage}
            />
          )}

          {activeTab === 'infohub' && appMode !== 'kontrol' && (
            <InfoHubScreen
              onOpenQrModal={() => setQrModalOpen(true)}
              onOpenVideoSettings={() => setPendingProtectedTarget(ProtectedMenuTarget.Video)}
              onOpenResearchModal={() => setPendingProtectedTarget(ProtectedMenuTarget.Research)}
            />
          )}
        </main>

        {/* Bottom Navigation */}
        <nav className="fixed bottom-0 left-0 right-0 max-w-[460px] mx-auto bg-white/98 backdrop-blur-md border-t border-slate-200 flex justify-around pt-2 pb-3 z-[999]">
          <button
            type="button"
            onClick={() => handleSwitchTab('profile')}
            className={`flex-1 min-h-[48px] flex flex-col items-center justify-center gap-0.5 cursor-pointer text-[11.5px] ${
              activeTab === 'profile'
                ? 'text-[#00629b] font-extrabold'
                : 'text-slate-600 font-semibold'
            }`}
          >
            <User className="w-6 h-6" />
            <span>Profil</span>
          </button>

          {appMode !== 'kontrol' && (
            <button
              type="button"
              onClick={() => handleSwitchTab('checklist')}
              className={`flex-1 min-h-[48px] flex flex-col items-center justify-center gap-0.5 cursor-pointer text-[11.5px] ${
                activeTab === 'checklist'
                  ? 'text-[#00629b] font-extrabold'
                  : 'text-slate-600 font-semibold'
              }`}
            >
              <CheckSquare className="w-6 h-6" />
              <span>Checklist</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => handleSwitchTab('evaluation')}
            className={`flex-1 min-h-[48px] flex flex-col items-center justify-center gap-0.5 cursor-pointer text-[11.5px] ${
              activeTab === 'evaluation'
                ? 'text-[#00629b] font-extrabold'
                : 'text-slate-600 font-semibold'
            }`}
          >
            <Lightbulb className="w-6 h-6" />
            <span>Evaluasi</span>
          </button>

          {appMode !== 'kontrol' && (
            <button
              type="button"
              onClick={() => handleSwitchTab('infohub')}
              className={`flex-1 min-h-[48px] flex flex-col items-center justify-center gap-0.5 cursor-pointer text-[11.5px] ${
                activeTab === 'infohub'
                  ? 'text-[#00629b] font-extrabold'
                  : 'text-slate-600 font-semibold'
              }`}
            >
              <BookOpen className="w-6 h-6" />
              <span>Info Hub</span>
            </button>
          )}
        </nav>
      </div>

      {/* Modals */}
      <StaffPasswordDialog
        target={pendingProtectedTarget}
        onClose={() => setPendingProtectedTarget(null)}
        onSuccess={handleProtectedSuccess}
      />

      <YouTubeVideoDialog
        open={videoModalOpen}
        videoUrl={videoUrl}
        onMarkCompleted={() => {
          setVideoModalOpen(false);
          notify('success', 'Video relaksasi telah diselesaikan.');
        }}
        onClose={() => setVideoModalOpen(false)}
      />

      <VideoSettingsDialog
        open={videoSettingsOpen}
        currentVideoUrl={videoUrl}
        onSave={(nextUrl) => {
          const saved = saveRelaxationVideoUrl(nextUrl);
          setVideoUrl(saved);
          setVideoSettingsOpen(false);
          notify('success', 'Tautan video edukasi berhasil disimpan!');
        }}
        onReset={() => {
          const def = resetRelaxationVideoUrl();
          setVideoUrl(def);
          notify('info', 'Link video direset ke default.');
        }}
        onClose={() => setVideoSettingsOpen(false)}
      />

      <BreathingExerciseDialog
        open={breathingModalOpen}
        onComplete={() => {
          setBreathingModalOpen(false);
          notify('success', 'Latihan napas dalam 4-2-6 selesai dilakukan.');
        }}
        onClose={() => setBreathingModalOpen(false)}
      />

      <ResearchDataDialog
        open={researchModalOpen}
        sessions={allSessions}
        sheetsWebhookUrl={sheetsWebhookUrl}
        onSaveSheetsUrl={(rawUrl) => {
          const saved = saveActiveSheetsWebAppUrl(rawUrl);
          setSheetsWebhookUrl(saved);
          if (!saved) {
            notify('info', 'URL Google Sheets dikosongkan (mode simpan perangkat).');
          } else {
            notify('success', 'URL Web App Google Sheets berhasil disimpan!');
          }
        }}
        onResetSheetsUrl={() => {
          const def = resetActiveSheetsWebAppUrl();
          setSheetsWebhookUrl(def);
          notify('info', 'URL Google Sheets dikembalikan ke pengaturan awal.');
        }}
        onDeleteSession={(id) => {
          setAllSessions((prev) => removeSessionById(prev, id));
        }}
        onRequestClearAll={() => {
          setConfirmState({
            title: 'Hapus Semua Data',
            message: 'Hapus seluruh riwayat data responden di perangkat ini?',
            confirmLabel: 'Hapus Semua',
            cancelLabel: 'Batal',
            variant: 'danger',
            onConfirm: () => {
              setConfirmState(null);
              clearStoredSessions();
              setAllSessions([]);
              notify('info', 'Seluruh riwayat data di perangkat ini telah dihapus.');
            },
          });
        }}
        onNotify={notify}
        onClose={() => setResearchModalOpen(false)}
      />

      <QrAccessDialog
        open={qrModalOpen}
        baseQrUrl={qrBaseUrl}
        appMode={appMode}
        unlockedIntervention={unlockedIntervention}
        unlockedControl={unlockedControl}
        onOpenUrlSettings={() => {
          setQrModalOpen(false);
          setPendingProtectedTarget(ProtectedMenuTarget.QrUrl);
        }}
        onRequestStaffAuth={(targetMode) => {
          setPendingProtectedTarget(
            targetMode === 'intervensi' ? 'qr_intervention' : 'qr_control'
          );
        }}
        onNotify={notify}
        onClose={() => setQrModalOpen(false)}
      />

      <QrUrlSettingsDialog
        open={qrUrlSettingsOpen}
        currentUrl={qrBaseUrl}
        onSave={(raw) => {
          const saved = saveActiveQrWebUrl(raw);
          setQrBaseUrl(saved);
          setQrUrlSettingsOpen(false);
          setQrModalOpen(true);
          notify('success', 'Link Netlify QR berhasil disimpan!');
        }}
        onReset={() => {
          const def = resetActiveQrWebUrl();
          setQrBaseUrl(def);
          notify('info', 'Link QR dikembalikan ke default Netlify.');
        }}
        onNotify={notify}
        onClose={() => {
          setQrUrlSettingsOpen(false);
          setQrModalOpen(true);
        }}
      />

      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title ?? ''}
        message={confirmState?.message ?? ''}
        confirmLabel={confirmState?.confirmLabel}
        cancelLabel={confirmState?.cancelLabel}
        variant={confirmState?.variant}
        onConfirm={() => confirmState?.onConfirm()}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  );
}

export default App;
