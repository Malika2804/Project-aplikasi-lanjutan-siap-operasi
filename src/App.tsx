import { useCallback, useEffect, useState } from 'react';
import { AppHeader } from './components/AppHeader';
import { BottomNavBar } from './components/BottomNavBar';
import { BreathingExerciseDialog } from './components/BreathingExerciseDialog';
import { ConfirmDialog } from './components/ConfirmDialog';
import { PatientResultSummaryDialog } from './components/PatientResultSummaryDialog';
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
  fetchSubmittedCodesFromGoogleSheets,
  getWibRealtimeString,
  sendStageToGoogleSheets,
} from './services/googleSheetsSyncService';
import {
  addSubmittedCode,
  clearActiveWorkspace,
  clearStoredSessions,
  getActiveQrWebUrl,
  getActiveSheetsWebAppUrl,
  getRelaxationVideoUrl,
  loadActiveWorkspace,
  loadAllSessions,
  loadSubmittedCodes,
  ProfileDraftFields,
  removeSessionById,
  resetActiveQrWebUrl,
  resetActiveSheetsWebAppUrl,
  resetRelaxationVideoUrl,
  saveActiveQrWebUrl,
  saveActiveSheetsWebAppUrl,
  saveActiveWorkspace,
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
import { calculateApaisScores } from './utils/apaisHelpers';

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
  const [initialWorkspace] = useState(() => loadActiveWorkspace(appMode));

  const [activeTab, setActiveTab] = useState<AppTab>(() => initialWorkspace?.activeTab ?? 'profile');
  const [fontIndex, setFontIndex] = useState<number>(() => initialWorkspace?.fontIndex ?? 1);

  const [allSessions, setAllSessions] = useState<PatientSession[]>(() => loadAllSessions());
  const [remoteSubmittedCodes, setRemoteSubmittedCodes] = useState<string[]>([]);
  const [submittedCodes, setSubmittedCodes] = useState<string[]>(() =>
    loadSubmittedCodes(loadAllSessions())
  );
  const [currentSession, setCurrentSession] = useState<PatientSession>(
    () => initialWorkspace?.session ?? createNewSession(appMode)
  );
  const [kontrolWaitingForPosttest, setKontrolWaitingForPosttest] = useState<boolean>(
    () => initialWorkspace?.kontrolWaitingForPosttest ?? false
  );
  const [evalDraftAnswers, setEvalDraftAnswers] = useState<(number | null)[]>(
    () => initialWorkspace?.evalDraftAnswers ?? [null, null, null, null, null, null]
  );
  const [profileDraft, setProfileDraft] = useState<ProfileDraftFields>(
    () =>
      initialWorkspace?.profileDraft ?? {
        code: '',
        age: '',
        gender: '',
        education: '',
        surgery: '',
      }
  );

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
  const [resultSummaryOpen, setResultSummaryOpen] = useState(false);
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

  useEffect(() => {
    let active = true;
    fetchSubmittedCodesFromGoogleSheets().then((codes) => {
      if (active && codes.length > 0) {
        setRemoteSubmittedCodes(codes);
      }
    });
    return () => {
      active = false;
    };
  }, [sheetsWebhookUrl]);

  useEffect(() => {
    const merged = new Set([
      ...loadSubmittedCodes(allSessions),
      ...remoteSubmittedCodes,
    ]);
    setSubmittedCodes(Array.from(merged).sort());
  }, [allSessions, remoteSubmittedCodes]);

  useEffect(() => {
    saveActiveWorkspace(appMode, {
      session: currentSession,
      activeTab,
      fontIndex,
      kontrolWaitingForPosttest,
      evalDraftAnswers,
      profileDraft,
    });
  }, [
    appMode,
    currentSession,
    activeTab,
    fontIndex,
    kontrolWaitingForPosttest,
    evalDraftAnswers,
    profileDraft,
  ]);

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

    if (currentSession.stage !== stage) {
      setEvalDraftAnswers([null, null, null, null, null, null]);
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
    setProfileDraft({
      code: fields.code,
      age: fields.age,
      gender: fields.gender,
      education: fields.education,
      surgery: fields.surgery,
    });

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
        setResultSummaryOpen(false);
        clearActiveWorkspace(appMode);
        setCurrentSession(createNewSession(appMode));
        setProfileDraft({ code: '', age: '', gender: '', education: '', surgery: '' });
        setEvalDraftAnswers([null, null, null, null, null, null]);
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

    const { anxiety, info } = calculateApaisScores(answers);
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
    addSubmittedCode(updatedSession.code);
    setAllSessions((prev) => upsertSession(prev, updatedSession));
    setEvalDraftAnswers([null, null, null, null, null, null]);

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
            `Data responden ${updatedSession.code} tersimpan. Berikut kesimpulan pengukuran kecemasan Anda.`
          );
          showTab('profile');
          setResultSummaryOpen(true);
        } else {
          notify('success', `Posttest responden ${updatedSession.code} berhasil disimpan.`);
          showTab('infohub');
          setResultSummaryOpen(true);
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

  const calculateOverallProgress = (): number => {
    if (currentSession.posttestDone) return 100;
    if (appMode === 'intervensi') {
      if (!currentSession.profileDone) return 15;
      if (!currentSession.pretestDone) return 30;
      const completedDomains = countCompletedDomains(currentSession.checklist);
      return Math.min(85, Math.round(30 + (completedDomains / DOMAIN_KEYS.length) * 55));
    } else {
      if (!currentSession.profileDone) return 20;
      if (!currentSession.pretestDone) return 40;
      return 75;
    }
  };

  return (
    <div className="min-h-screen bg-[#f1f5f9] text-[#0f172a] flex justify-center overflow-x-clip">
      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

      <div className="w-full max-w-[480px] bg-white min-h-screen flex flex-col relative shadow-[0_20px_40px_-15px_rgba(15,118,110,0.07)] border-x border-slate-200/60">
        <AppHeader
          appMode={appMode}
          sessionsCount={allSessions.length}
          progressPercent={calculateOverallProgress()}
          fontIndex={fontIndex}
          socialBrowser={socialBrowser}
          onChangeFontIndex={setFontIndex}
          onOpenQrModal={() => setQrModalOpen(true)}
          onRequestProtectedMenu={setPendingProtectedTarget}
          onOpenSystemBrowser={openSystemBrowserFromInApp}
        />

        {/* Main Content */}
        <main className="flex-1 px-4 pt-3.5 pb-36 overflow-y-auto">
          {activeTab === 'profile' && (
            <ProfileScreen
              appMode={appMode}
              session={currentSession}
              allSessions={allSessions}
              submittedCodes={submittedCodes}
              draftProfile={profileDraft}
              onDraftChange={setProfileDraft}
              onSaveProfile={handleSaveProfile}
              onRequestNewSession={handleRequestNewSession}
              onOpenResearchData={() => setPendingProtectedTarget(ProtectedMenuTarget.Research)}
              onOpenResultSummary={() => setResultSummaryOpen(true)}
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
              draftAnswers={evalDraftAnswers}
              onDraftAnswersChange={setEvalDraftAnswers}
              onStartKontrolPosttest={() => openEvaluationStage('posttest')}
              onSubmitStage={handleSubmitEvaluationStage}
            />
          )}

          {activeTab === 'infohub' && appMode !== 'kontrol' && (
            <InfoHubScreen
              session={currentSession}
              onOpenResultSummary={() => setResultSummaryOpen(true)}
              onOpenQrModal={() => setQrModalOpen(true)}
              onOpenVideoSettings={() => setPendingProtectedTarget(ProtectedMenuTarget.Video)}
              onOpenResearchModal={() => setPendingProtectedTarget(ProtectedMenuTarget.Research)}
            />
          )}
        </main>

        <BottomNavBar
          appMode={appMode}
          activeTab={activeTab}
          onSelectTab={handleSwitchTab}
        />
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
          if (currentSession.id === id) {
            clearActiveWorkspace(appMode);
            setCurrentSession(createNewSession(appMode));
            setProfileDraft({ code: '', age: '', gender: '', education: '', surgery: '' });
            setEvalDraftAnswers([null, null, null, null, null, null]);
            setKontrolWaitingForPosttest(false);
            setEvalSyncStatus({ state: 'idle', message: '' });
            showTab('profile');
          }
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
              if (currentSession.pretestDone) {
                clearActiveWorkspace(appMode);
                setCurrentSession(createNewSession(appMode));
                setProfileDraft({ code: '', age: '', gender: '', education: '', surgery: '' });
                setEvalDraftAnswers([null, null, null, null, null, null]);
                setKontrolWaitingForPosttest(false);
                setEvalSyncStatus({ state: 'idle', message: '' });
                showTab('profile');
              }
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

      <PatientResultSummaryDialog
        open={resultSummaryOpen}
        session={currentSession}
        onOpenBreathing={
          appMode !== 'kontrol'
            ? () => {
                setResultSummaryOpen(false);
                setBreathingModalOpen(true);
              }
            : undefined
        }
        onClose={() => setResultSummaryOpen(false)}
      />
    </div>
  );
}

export default App;
