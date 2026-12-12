import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { StepMissionModal } from './components/StepMissionModal';
import { ViewSkeleton } from './components/ViewSkeleton';
import { getInitialViewFromUrl, useSeoMeta } from './hooks/useSeoMeta';
import type { AppView, PlayerProgress, RoadmapStep } from './types/game';
import { sanitizeCallsign } from './utils/sanitize';
import {
  computeDerivedBadges,
  createInitialProgress,
  loadProgress,
  saveProgress,
} from './utils/storage';

const RoadmapView = lazy(() => import('./views/RoadmapView'));
const ToolsView = lazy(() => import('./views/ToolsView'));
const ArenaView = lazy(() => import('./views/ArenaView'));
const ProfileView = lazy(() => import('./views/ProfileView'));

export function App() {
  const [activeView, setActiveView] = useState<AppView>(() => getInitialViewFromUrl());
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [activeStep, setActiveStep] = useState<RoadmapStep | null>(null);
  const [highlightedToolId, setHighlightedToolId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useSeoMeta(activeView);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    const rootEl = document.documentElement;
    if (progress.theme === 'dark') {
      rootEl.classList.add('dark');
    } else {
      rootEl.classList.remove('dark');
    }
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', progress.theme === 'dark' ? '#09090b' : '#fafafa');
    }
  }, [progress.theme]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2600);
  }, []);

  const updateProgress = useCallback((updater: (prev: PlayerProgress) => PlayerProgress) => {
    setProgress((prev) => {
      const updated = computeDerivedBadges({
        ...updater(prev),
        lastActiveIso: new Date().toISOString(),
      });
      return updated;
    });
  }, []);

  const handleToggleTheme = useCallback(() => {
    updateProgress((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, [updateProgress]);

  const handleRecordAnswer = useCallback(
    (isCorrect: boolean) => {
      updateProgress((prev) => {
        const nextStreak = isCorrect ? prev.streak + 1 : 0;
        const streakBonus = isCorrect && nextStreak >= 3 ? 10 : 0;
        const xpGain = isCorrect ? 35 + streakBonus : 5;
        return {
          ...prev,
          xp: prev.xp + xpGain,
          streak: nextStreak,
          bestStreak: Math.max(prev.bestStreak, nextStreak),
          correctAnswersCount: prev.correctAnswersCount + (isCorrect ? 1 : 0),
          totalAnswersCount: prev.totalAnswersCount + 1,
        };
      });
    },
    [updateProgress],
  );

  const handleCompleteStep = useCallback(
    (step: RoadmapStep) => {
      let newlyCompleted = false;
      updateProgress((prev) => {
        if (prev.completedStepIds.includes(step.id)) {
          return prev;
        }
        newlyCompleted = true;
        return {
          ...prev,
          xp: prev.xp + step.xpReward,
          completedStepIds: [...prev.completedStepIds, step.id],
        };
      });
      if (newlyCompleted) {
        showToast(`Step Cleared! +${step.xpReward} XP`);
      }
    },
    [updateProgress, showToast],
  );

  const handleToggleExplorerMode = useCallback(() => {
    updateProgress((prev) => ({
      ...prev,
      explorerMode: !prev.explorerMode,
    }));
  }, [updateProgress]);

  const handleMarkToolReviewed = useCallback(
    (toolId: string) => {
      let added = false;
      updateProgress((prev) => {
        if (prev.reviewedToolIds.includes(toolId)) {
          return prev;
        }
        added = true;
        return {
          ...prev,
          xp: prev.xp + 15,
          reviewedToolIds: [...prev.reviewedToolIds, toolId],
        };
      });
      if (added) {
        showToast('Tool Mastered! +15 XP');
      }
    },
    [updateProgress, showToast],
  );

  const handleCompleteArenaItem = useCallback(
    (arenaId: string, xpReward: number) => {
      let added = false;
      updateProgress((prev) => {
        if (prev.completedArenaIds.includes(arenaId)) {
          return prev;
        }
        added = true;
        return {
          ...prev,
          xp: prev.xp + xpReward,
          completedArenaIds: [...prev.completedArenaIds, arenaId],
        };
      });
      if (added) {
        showToast(`Simulation Cleared! +${xpReward} XP`);
      }
    },
    [updateProgress, showToast],
  );

  const handleOpenToolInCodex = useCallback((toolId: string) => {
    setActiveStep(null);
    setHighlightedToolId(toolId);
    setActiveView('tools');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleChangeView = useCallback((view: AppView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 bg-ops-grid text-zinc-950 dark:text-zinc-100 flex flex-col pb-20 md:pb-0 transition-colors">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-zinc-950 focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white"
        >
          Skip to main content
        </a>

        <Navbar
          activeView={activeView}
          onChangeView={handleChangeView}
          onToggleTheme={handleToggleTheme}
          progress={progress}
        />

        <main id="main-content" className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
          <Suspense fallback={<ViewSkeleton label={`Loading ${activeView} view...`} />}>
            {activeView === 'roadmap' && (
              <RoadmapView
                progress={progress}
                onSelectStep={setActiveStep}
                onToggleExplorerMode={handleToggleExplorerMode}
                onJumpToTools={() => handleChangeView('tools')}
              />
            )}

            {activeView === 'tools' && (
              <ToolsView
                progress={progress}
                highlightedToolId={highlightedToolId}
                onClearHighlight={() => setHighlightedToolId(null)}
                onMarkToolReviewed={handleMarkToolReviewed}
              />
            )}

            {activeView === 'arena' && (
              <ArenaView
                progress={progress}
                onCompleteArenaItem={handleCompleteArenaItem}
                onRecordAnswer={handleRecordAnswer}
              />
            )}

            {activeView === 'profile' && (
              <ProfileView
                progress={progress}
                onUpdateCallsign={(raw) =>
                  updateProgress((prev) => ({
                    ...prev,
                    callsign: sanitizeCallsign(raw),
                  }))
                }
                onImportProgress={(imported) => {
                  setProgress(imported);
                  showToast('Progress Imported Safely');
                }}
                onResetProgress={() => {
                  const fresh = createInitialProgress();
                  setProgress(fresh);
                  showToast('Progress Reset');
                }}
              />
            )}
          </Suspense>
        </main>

        <footer className="border-t border-zinc-200 dark:border-zinc-800/80 bg-white/80 dark:bg-zinc-950/80 py-6 text-xs text-zinc-600 dark:text-zinc-400">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p>
              <strong className="text-zinc-950 dark:text-zinc-200">OpsQuest</strong> — Frontend
              DevOps Transition Game for Software Engineers. All progress stays safely in your
              browser.
            </p>
            <div className="flex flex-wrap gap-4 font-semibold">
              <button
                type="button"
                onClick={() => handleChangeView('roadmap')}
                className="hover:text-pink-700 dark:hover:text-pink-400 cursor-pointer"
              >
                7-Stage Roadmap
              </button>
              <button
                type="button"
                onClick={() => handleChangeView('tools')}
                className="hover:text-pink-700 dark:hover:text-pink-400 cursor-pointer"
              >
                Tool Decision Matrix
              </button>
              <button
                type="button"
                onClick={() => handleChangeView('arena')}
                className="hover:text-pink-700 dark:hover:text-pink-400 cursor-pointer"
              >
                Incident Simulator
              </button>
            </div>
          </div>
        </footer>

        {activeStep && (
          <StepMissionModal
            step={activeStep}
            isCompleted={progress.completedStepIds.includes(activeStep.id)}
            onClose={() => setActiveStep(null)}
            onRecordAnswer={handleRecordAnswer}
            onCompleteStep={handleCompleteStep}
            onOpenToolInCodex={handleOpenToolInCodex}
          />
        )}

        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-20 right-4 z-50 md:bottom-6 inline-flex items-center gap-2 rounded-2xl border border-pink-700/40 bg-zinc-950 px-4 py-2.5 text-sm font-bold text-white shadow-2xl"
          >
            <Sparkles className="h-4 w-4 text-pink-400" aria-hidden="true" />
            {toast}
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}

export default App;
