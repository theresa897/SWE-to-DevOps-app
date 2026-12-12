import { useState } from 'react';
import {
  Award,
  Check,
  Cloud,
  Compass,
  Container,
  Download,
  Flame,
  GitBranch,
  Lock,
  Server,
  RotateCcw,
  Shield,
  Terminal,
  Workflow,
  Trophy,
  Upload,
} from 'lucide-react';
import { BADGE_DEFINITIONS } from '../data/arena';
import { ALL_ROADMAP_STEPS, ROADMAP_STAGES } from '../data/roadmap';
import { DEVOPS_TOOLS } from '../data/tools';
import type { BadgeDefinition, PlayerProgress } from '../types/game';
import { getRankForXp, RANK_TIERS } from '../utils/ranks';
import { sanitizeCallsign } from '../utils/sanitize';
import { validateProgressPayload } from '../utils/storage';

interface ProfileViewProps {
  progress: PlayerProgress;
  onUpdateCallsign: (callsign: string) => void;
  onImportProgress: (next: PlayerProgress) => void;
  onResetProgress: () => void;
}

const BADGE_ICONS: Record<BadgeDefinition['iconKey'], typeof Terminal> = {
  terminal: Terminal,
  container: Container,
  workflow: Workflow,
  cloud: Cloud,
  compass: Compass,
  shield: Shield,
  flame: Flame,
  award: Award,
  git: GitBranch,
  server: Server,
};

export default function ProfileView({
  progress,
  onUpdateCallsign,
  onImportProgress,
  onResetProgress,
}: ProfileViewProps) {
  const [callsignInput, setCallsignInput] = useState(progress.callsign);
  const [savedCallsign, setSavedCallsign] = useState(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const rank = getRankForXp(progress.xp);
  const completedSet = new Set(progress.completedStepIds);
  const unlockedBadges = new Set(progress.unlockedBadgeIds);

  const accuracy =
    progress.totalAnswersCount > 0
      ? Math.round((progress.correctAnswersCount / progress.totalAnswersCount) * 100)
      : 0;

  const readinessScore = Math.min(
    100,
    Math.round(
      (progress.completedStepIds.length / ALL_ROADMAP_STEPS.length) * 65 +
        (progress.reviewedToolIds.length / DEVOPS_TOOLS.length) * 20 +
        Math.min(1, progress.completedArenaIds.length / 6) * 15,
    ),
  );

  const handleSaveCallsign = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = sanitizeCallsign(callsignInput);
    setCallsignInput(cleaned);
    onUpdateCallsign(cleaned);
    setSavedCallsign(true);
    window.setTimeout(() => setSavedCallsign(false), 1800);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(progress, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'opsquest-progress.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      return;
    }
    if (file.size > 100_000) {
      setImportStatus('Rejected: file exceeds 100 KB safety limit.');
      return;
    }
    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      const validated = validateProgressPayload(parsed);
      if (!validated) {
        setImportStatus('Rejected: invalid or tampered OpsQuest progress payload.');
        return;
      }
      onImportProgress(validated);
      setCallsignInput(validated.callsign);
      setImportStatus('Progress verified & imported safely.');
    } catch {
      setImportStatus('Rejected: could not parse JSON file.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-8">
      {/* Header Summary */}
      <section className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-gradient-to-br from-white via-white to-pink-50/80 dark:from-zinc-900 dark:via-zinc-900 dark:to-pink-950/35 p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-pink-700/30 dark:border-pink-600/40 bg-pink-50 dark:bg-pink-950/50 px-3 py-1 text-xs font-bold text-pink-800 dark:text-pink-300">
              <Trophy className="h-3.5 w-3.5 text-pink-700 dark:text-pink-400" aria-hidden="true" />
              Engineer Profile &amp; Transition Readiness
            </div>
            <h1 className="mt-3 text-2xl font-extrabold text-zinc-950 dark:text-white sm:text-3xl">
              {progress.callsign} — Lv.{rank.current.level} {rank.current.title}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-zinc-700 dark:text-zinc-300">
              {rank.current.summary}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950/75 p-3.5 text-center">
              <span className="block text-xs text-zinc-500 dark:text-zinc-400">Readiness</span>
              <span className="mt-1 block text-xl font-extrabold text-pink-700 dark:text-pink-400">
                {readinessScore}%
              </span>
            </div>
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950/75 p-3.5 text-center">
              <span className="block text-xs text-zinc-500 dark:text-zinc-400">Total XP</span>
              <span className="mt-1 block text-xl font-extrabold text-zinc-950 dark:text-white">
                {progress.xp.toLocaleString()}
              </span>
            </div>
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950/75 p-3.5 text-center">
              <span className="block text-xs text-zinc-500 dark:text-zinc-400">Accuracy</span>
              <span className="mt-1 block text-xl font-extrabold text-zinc-950 dark:text-pink-300">
                {accuracy}%
              </span>
            </div>
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950/75 p-3.5 text-center">
              <span className="block text-xs text-zinc-500 dark:text-zinc-400">Best Streak</span>
              <span className="mt-1 block text-xl font-extrabold text-pink-700 dark:text-pink-400">
                {progress.bestStreak}x
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Stage Mastery Breakdown + Rank Ladder */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/80 p-6 space-y-4 shadow-xs">
          <h2 className="text-lg font-extrabold text-zinc-950 dark:text-white">
            7-Pillar DevOps Readiness
          </h2>
          <div className="space-y-3.5">
            {ROADMAP_STAGES.map((stage) => {
              const cleared = stage.steps.filter((s) => completedSet.has(s.id)).length;
              const pct = Math.round((cleared / stage.steps.length) * 100);
              return (
                <div key={stage.id}>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span className="text-zinc-800 dark:text-zinc-200">
                      Stage {stage.order}: {stage.title}
                    </span>
                    <span className="text-zinc-500 dark:text-zinc-400">
                      {cleared}/{stage.steps.length}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-zinc-950 to-pink-700 dark:from-pink-600 dark:to-pink-400 transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/80 p-6 space-y-4 shadow-xs">
          <h2 className="text-lg font-extrabold text-zinc-950 dark:text-white">
            Transition Rank Ladder
          </h2>
          <div className="space-y-2.5">
            {RANK_TIERS.map((tier) => {
              const reached = progress.xp >= tier.minXp;
              const isCurrent = rank.current.level === tier.level;
              return (
                <div
                  key={tier.level}
                  className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs ${
                    isCurrent
                      ? 'border-zinc-950 bg-zinc-950 text-white dark:border-pink-600 dark:bg-pink-950/50 dark:text-white'
                      : reached
                        ? 'border-pink-700/35 bg-pink-50 dark:bg-pink-950/20 text-zinc-900 dark:text-zinc-200'
                        : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50 text-zinc-400 dark:text-zinc-500'
                  }`}
                >
                  <div>
                    <span className="font-bold">
                      Lv.{tier.level} {tier.title}
                    </span>
                    <p className="text-[11px] opacity-80">{tier.summary}</p>
                  </div>
                  <span className="shrink-0 font-mono font-bold">{tier.minXp} XP</span>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Achievements */}
      <section className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/80 p-6 space-y-4 shadow-xs">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-zinc-950 dark:text-white">
            Achievement Badges ({unlockedBadges.size}/{BADGE_DEFINITIONS.length})
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {BADGE_DEFINITIONS.map((badge) => {
            const unlocked = unlockedBadges.has(badge.id);
            const Icon = BADGE_ICONS[badge.iconKey];
            return (
              <article
                key={badge.id}
                className={`rounded-2xl border p-4 transition ${
                  unlocked
                    ? 'border-pink-700/40 bg-pink-50/70 dark:bg-pink-950/30'
                    : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 opacity-65'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                      unlocked
                        ? 'bg-zinc-950 text-pink-400 dark:bg-pink-700 dark:text-white'
                        : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-500'
                    }`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  {!unlocked && (
                    <Lock className="h-4 w-4 text-zinc-400 dark:text-zinc-600" aria-hidden="true" />
                  )}
                </div>
                <h3 className="mt-3 text-sm font-extrabold text-zinc-950 dark:text-white">
                  {badge.name}
                </h3>
                <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-300">{badge.description}</p>
                <span className="mt-2 block text-[11px] font-semibold text-pink-700 dark:text-pink-300">
                  {badge.conditionLabel}
                </span>
              </article>
            );
          })}
        </div>
      </section>

      {/* Callsign & Safe Persistence Controls */}
      <section className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/80 p-6 space-y-5 shadow-xs">
        <h2 className="text-lg font-extrabold text-zinc-950 dark:text-white">
          Callsign &amp; Validated Local Progress Backup
        </h2>

        <form onSubmit={handleSaveCallsign} className="flex flex-col sm:flex-row gap-3 max-w-lg">
          <input
            type="text"
            value={callsignInput}
            onChange={(e) => setCallsignInput(e.target.value)}
            maxLength={24}
            aria-label="Engineer callsign"
            className="flex-1 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 px-3.5 py-2 text-sm text-zinc-950 dark:text-white focus:border-pink-700 focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-zinc-950 dark:bg-pink-700 px-4 py-2 text-sm font-bold text-white hover:bg-zinc-800 dark:hover:bg-pink-600 cursor-pointer"
          >
            {savedCallsign ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                Saved
              </>
            ) : (
              'Update Callsign'
            )}
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-3 border-t border-zinc-200 dark:border-zinc-800 pt-4">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 px-4 py-2 text-xs font-bold text-zinc-800 dark:text-zinc-200 hover:text-zinc-950 dark:hover:text-white cursor-pointer"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Export Progress JSON
          </button>

          <label className="inline-flex items-center gap-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 px-4 py-2 text-xs font-bold text-zinc-800 dark:text-zinc-200 hover:text-zinc-950 dark:hover:text-white cursor-pointer">
            <Upload className="h-4 w-4" aria-hidden="true" />
            Import Progress JSON
            <input
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="sr-only"
            />
          </label>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-pink-700/30 bg-pink-50 dark:bg-pink-950/40 px-4 py-2 text-xs font-bold text-pink-800 dark:text-pink-300 hover:bg-pink-100 dark:hover:bg-pink-900/40 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset Progress
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setCallsignInput('SWE Explorer');
                  setConfirmReset(false);
                }}
                className="rounded-xl bg-pink-700 px-3 py-2 text-xs font-bold text-white hover:bg-pink-600 cursor-pointer"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-xl border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        {importStatus && (
          <p className="text-xs font-semibold text-pink-700 dark:text-pink-300">{importStatus}</p>
        )}
      </section>
    </div>
  );
}
