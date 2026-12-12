import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Compass,
  Lock,
  Play,
  Sparkles,
  Unlock,
} from 'lucide-react';
import { ALL_ROADMAP_STEPS, ROADMAP_STAGES } from '../data/roadmap';
import { DEVOPS_TOOLS } from '../data/tools';
import type { PlayerProgress, RoadmapStage, RoadmapStep } from '../types/game';
import { getRankForXp } from '../utils/ranks';

interface RoadmapViewProps {
  progress: PlayerProgress;
  onSelectStep: (step: RoadmapStep) => void;
  onToggleExplorerMode: () => void;
  onJumpToTools: () => void;
}

const ACCENT_CLASSES: Record<
  RoadmapStage['accentColor'],
  { border: string; badge: string; bar: string }
> = {
  sky: {
    border: 'border-zinc-200 dark:border-zinc-800',
    badge:
      'bg-zinc-950 text-white border-zinc-950 dark:bg-pink-950/60 dark:text-pink-300 dark:border-pink-700/40',
    bar: 'from-zinc-950 to-pink-700 dark:from-pink-600 dark:to-pink-400',
  },
  indigo: {
    border: 'border-zinc-200 dark:border-zinc-800',
    badge:
      'bg-pink-50 text-pink-800 border-pink-700/30 dark:bg-pink-950/60 dark:text-pink-300 dark:border-pink-700/40',
    bar: 'from-zinc-950 to-pink-700 dark:from-pink-600 dark:to-pink-400',
  },
  emerald: {
    border: 'border-zinc-200 dark:border-zinc-800',
    badge:
      'bg-zinc-950 text-white border-zinc-950 dark:bg-pink-950/60 dark:text-pink-300 dark:border-pink-700/40',
    bar: 'from-zinc-950 to-pink-700 dark:from-pink-600 dark:to-pink-400',
  },
  amber: {
    border: 'border-zinc-200 dark:border-zinc-800',
    badge:
      'bg-pink-50 text-pink-800 border-pink-700/30 dark:bg-pink-950/60 dark:text-pink-300 dark:border-pink-700/40',
    bar: 'from-zinc-950 to-pink-700 dark:from-pink-600 dark:to-pink-400',
  },
  violet: {
    border: 'border-zinc-200 dark:border-zinc-800',
    badge:
      'bg-zinc-950 text-white border-zinc-950 dark:bg-pink-950/60 dark:text-pink-300 dark:border-pink-700/40',
    bar: 'from-zinc-950 to-pink-700 dark:from-pink-600 dark:to-pink-400',
  },
  cyan: {
    border: 'border-zinc-200 dark:border-zinc-800',
    badge:
      'bg-pink-50 text-pink-800 border-pink-700/30 dark:bg-pink-950/60 dark:text-pink-300 dark:border-pink-700/40',
    bar: 'from-zinc-950 to-pink-700 dark:from-pink-600 dark:to-pink-400',
  },
  rose: {
    border: 'border-pink-700/30 dark:border-pink-700/40',
    badge:
      'bg-pink-700 text-white border-pink-700 dark:bg-pink-700 dark:text-white dark:border-pink-500',
    bar: 'from-zinc-950 to-pink-700 dark:from-pink-600 dark:to-pink-400',
  },
};

export default function RoadmapView({
  progress,
  onSelectStep,
  onToggleExplorerMode,
  onJumpToTools,
}: RoadmapViewProps) {
  const completedSet = new Set(progress.completedStepIds);
  const rank = getRankForXp(progress.xp);
  const totalSteps = ALL_ROADMAP_STEPS.length;
  const completedCount = completedSet.size;
  const overallPercent = Math.round((completedCount / totalSteps) * 100);

  const nextRecommendedStep =
    ALL_ROADMAP_STEPS.find((step) => !completedSet.has(step.id)) ?? ALL_ROADMAP_STEPS[0];

  const isStageUnlocked = (stageOrder: number): boolean => {
    if (progress.explorerMode || stageOrder === 1) {
      return true;
    }
    const prevStage = ROADMAP_STAGES.find((s) => s.order === stageOrder - 1);
    if (!prevStage) {
      return true;
    }
    const clearedInPrev = prevStage.steps.filter((st) => completedSet.has(st.id)).length;
    return clearedInPrev >= 2;
  };

  const toolNameById = new Map(DEVOPS_TOOLS.map((t) => [t.id, t.name]));

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-gradient-to-br from-white via-white to-pink-50/80 dark:from-zinc-900 dark:via-zinc-900 dark:to-pink-950/30 p-6 sm:p-8 shadow-sm dark:shadow-2xl">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-pink-700/30 dark:border-pink-600/40 bg-pink-50 dark:bg-pink-950/50 px-3 py-1 text-xs font-bold text-pink-800 dark:text-pink-300">
              <Sparkles className="h-3.5 w-3.5 text-pink-700 dark:text-pink-400" aria-hidden="true" />
              7-Stage Transition Campaign • {completedCount}/{totalSteps} Steps Cleared
            </div>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-zinc-950 dark:text-white sm:text-4xl">
              From Software Engineer to DevOps &amp; SRE
            </h1>
            <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
              You already understand Git, code, and HTTP APIs. Level up across Linux, Containers,
              CI/CD, Terraform IaC, Kubernetes, and Observability — learning{' '}
              <strong className="text-zinc-950 dark:text-white">which tool to use and when</strong>{' '}
              through real production scenarios.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onSelectStep(nextRecommendedStep)}
                className="inline-flex items-center gap-2 rounded-xl bg-zinc-950 dark:bg-pink-700 px-5 py-2.5 text-sm font-extrabold text-white shadow-lg shadow-zinc-950/15 dark:shadow-pink-950/40 hover:bg-zinc-800 dark:hover:bg-pink-600 transition cursor-pointer"
              >
                <Play className="h-4 w-4 fill-current text-pink-400 dark:text-white" aria-hidden="true" />
                {completedCount === totalSteps
                  ? 'Replay Any Mission'
                  : `Continue: ${nextRecommendedStep.title}`}
              </button>
              <button
                type="button"
                onClick={onJumpToTools}
                className="inline-flex items-center gap-2 rounded-xl border border-pink-700/35 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-4 py-2.5 text-sm font-bold text-pink-800 dark:text-pink-300 hover:bg-pink-50 dark:hover:bg-zinc-800 transition cursor-pointer"
              >
                <Compass className="h-4 w-4 text-pink-700 dark:text-pink-400" aria-hidden="true" />
                Tool Decision Matrix
              </button>
            </div>
          </div>

          {/* Rank & Explorer Switch Card */}
          <div className="w-full lg:w-80 shrink-0 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/90 dark:bg-zinc-950/80 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Current Rank
                </span>
                <p className="text-lg font-extrabold text-zinc-950 dark:text-white">
                  Lv.{rank.current.level} {rank.current.title}
                </p>
              </div>
              <span className="rounded-xl bg-pink-700 px-3 py-1 text-sm font-extrabold text-white">
                {overallPercent}%
              </span>
            </div>

            <div>
              <div className="flex justify-between text-xs text-zinc-600 dark:text-zinc-400 mb-1.5">
                <span>Roadmap Progress</span>
                <span>
                  {completedCount}/{totalSteps} steps
                </span>
              </div>
              <div
                className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800"
                role="progressbar"
                aria-valuenow={overallPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Overall DevOps roadmap completion"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-zinc-950 to-pink-700 dark:from-pink-600 dark:to-pink-400 transition-all duration-500"
                  style={{ width: `${overallPercent}%` }}
                />
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-zinc-200 dark:border-zinc-800 pt-3">
              <div>
                <span className="block text-xs font-semibold text-zinc-900 dark:text-zinc-200">
                  Explorer Mode
                </span>
                <span className="block text-[11px] text-zinc-500 dark:text-zinc-400">
                  Unlock all 7 stages freely
                </span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={progress.explorerMode}
                onClick={onToggleExplorerMode}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition cursor-pointer ${
                  progress.explorerMode ? 'bg-pink-700' : 'bg-zinc-300 dark:bg-zinc-700'
                }`}
              >
                <span className="sr-only">Toggle Explorer Mode</span>
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                    progress.explorerMode ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 7-Stage Campaign List */}
      <section aria-label="DevOps Transition Roadmap Stages" className="space-y-6">
        {ROADMAP_STAGES.map((stage) => {
          const unlocked = isStageUnlocked(stage.order);
          const accent = ACCENT_CLASSES[stage.accentColor];
          const clearedSteps = stage.steps.filter((s) => completedSet.has(s.id)).length;
          const stagePercent = Math.round((clearedSteps / stage.steps.length) * 100);

          return (
            <article
              key={stage.id}
              className={`rounded-3xl border bg-white dark:bg-zinc-900/80 p-5 sm:p-6 shadow-xs transition ${
                unlocked ? accent.border : 'border-zinc-200 dark:border-zinc-800/80 opacity-85'
              }`}
            >
              {/* Stage Header */}
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-bold ${accent.badge}`}
                    >
                      {unlocked ? (
                        <Unlock className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <Lock className="h-3 w-3" aria-hidden="true" />
                      )}
                      Stage {stage.order} • {stage.badgeTitle}
                    </span>
                    <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                      {clearedSteps}/{stage.steps.length} steps cleared
                    </span>
                  </div>
                  <h2 className="text-xl font-extrabold text-zinc-950 dark:text-white sm:text-2xl">
                    {stage.title}
                  </h2>
                  <p className="text-sm text-zinc-600 dark:text-zinc-300 max-w-3xl">
                    {stage.summary}
                  </p>
                </div>

                {/* Stage progress mini bar */}
                <div className="w-full sm:w-44 shrink-0">
                  <div className="flex justify-between text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-1">
                    <span>Mastery</span>
                    <span>{stagePercent}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${accent.bar} transition-all duration-300`}
                      style={{ width: `${stagePercent}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* SWE -> DevOps Bridge Strip */}
              <div className="mt-4 grid gap-2.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 p-3.5 text-xs sm:grid-cols-2">
                <div>
                  <span className="font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Where you start (SWE):
                  </span>
                  <p className="mt-0.5 text-zinc-700 dark:text-zinc-300">{stage.sweStartingPoint}</p>
                </div>
                <div>
                  <span className="font-bold uppercase tracking-wider text-pink-700 dark:text-pink-400">
                    Where you arrive (DevOps):
                  </span>
                  <p className="mt-0.5 text-zinc-900 dark:text-zinc-200 font-medium">
                    {stage.devopsDestination}
                  </p>
                </div>
              </div>

              {/* Steps Grid */}
              <div className="mt-5 grid gap-4 md:grid-cols-3">
                {stage.steps.map((step) => {
                  const done = completedSet.has(step.id);
                  return (
                    <button
                      key={step.id}
                      type="button"
                      disabled={!unlocked}
                      onClick={() => onSelectStep(step)}
                      className={`group flex flex-col justify-between rounded-2xl border p-4 text-left transition ${
                        !unlocked
                          ? 'border-zinc-200 dark:border-zinc-800/80 bg-zinc-50 dark:bg-zinc-950/40 cursor-not-allowed opacity-65'
                          : done
                            ? 'border-pink-700/45 bg-pink-50/50 dark:bg-pink-950/20 hover:border-pink-700 cursor-pointer'
                            : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950/70 hover:border-zinc-950 dark:hover:border-pink-600 hover:shadow-md cursor-pointer'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                          <span className="text-zinc-500 dark:text-zinc-400">
                            Step {stage.order}.{step.stepNumber}
                          </span>
                          {done ? (
                            <span className="inline-flex items-center gap-1 text-pink-700 dark:text-pink-400 font-bold">
                              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                              Cleared
                            </span>
                          ) : unlocked ? (
                            <span className="font-bold text-pink-700 dark:text-pink-400">
                              +{step.xpReward} XP
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-zinc-400 dark:text-zinc-500">
                              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                              Locked
                            </span>
                          )}
                        </div>

                        <h3 className="mt-2 text-base font-bold text-zinc-950 dark:text-white group-hover:text-pink-700 dark:group-hover:text-pink-300 transition">
                          {step.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                          {step.subtitle}
                        </p>

                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {step.toolIds.slice(0, 3).map((tid) => (
                            <span
                              key={tid}
                              className="rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 px-2 py-0.5 text-[11px] font-medium text-zinc-700 dark:text-zinc-300"
                            >
                              {toolNameById.get(tid) ?? tid}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-zinc-200/80 dark:border-zinc-800/80 pt-3 text-xs font-semibold">
                        <span className="inline-flex items-center gap-1 text-zinc-500 dark:text-zinc-400">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          {step.estimatedMinutes} min
                        </span>
                        <span className="inline-flex items-center gap-1 text-zinc-950 dark:text-pink-400 group-hover:text-pink-700 group-hover:translate-x-0.5 transition font-bold">
                          {done ? 'Review' : unlocked ? 'Play Quest' : 'Clear 2 in prior stage'}
                          {unlocked && <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </article>
          );
        })}
      </section>

      {/* Crawl-friendly Transition FAQ */}
      <section
        aria-labelledby="faq-heading"
        className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-6"
      >
        <h2 id="faq-heading" className="text-lg font-extrabold text-zinc-950 dark:text-white">
          Quick Guide: Software Engineer to DevOps Transition FAQ
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3 text-sm">
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 p-4">
            <h3 className="font-bold text-zinc-950 dark:text-pink-300">
              Do I need Kubernetes on day one?
            </h3>
            <p className="mt-1.5 text-zinc-600 dark:text-zinc-300 leading-relaxed">
              No. Start with Linux processes, DNS/TLS, Docker, and Docker Compose. Many startups run
              reliably on Compose or managed PaaS until multi-node scaling requires Kubernetes.
            </p>
          </div>
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 p-4">
            <h3 className="font-bold text-pink-800 dark:text-pink-300">
              Terraform vs Ansible: when to use each?
            </h3>
            <p className="mt-1.5 text-zinc-600 dark:text-zinc-300 leading-relaxed">
              Use Terraform to provision cloud infrastructure (VPCs, RDS, EKS, IAM) with state
              tracking. Use Ansible to configure OS packages and services inside existing VMs.
            </p>
          </div>
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 p-4">
            <h3 className="font-bold text-zinc-950 dark:text-pink-300">
              How does SWE experience help?
            </h3>
            <p className="mt-1.5 text-zinc-600 dark:text-zinc-300 leading-relaxed">
              Modern DevOps is software engineering applied to infrastructure: modular IaC, CI/CD
              pipelines, automated tests, observability instrumentation, and clean abstractions.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
