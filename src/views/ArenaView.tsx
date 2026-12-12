import { useMemo, useState } from 'react';
import {
  AlertOctagon,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  GitBranch,
  RotateCcw,
  ShieldAlert,
  Swords,
  Terminal,
  XCircle,
} from 'lucide-react';
import {
  INCIDENT_SCENARIOS,
  PIPELINE_CHALLENGES,
  TOOL_BATTLE_QUESTIONS,
} from '../data/arena';
import type { PipelineChallenge, PipelineStepItem, PlayerProgress } from '../types/game';

interface ArenaViewProps {
  progress: PlayerProgress;
  onCompleteArenaItem: (arenaId: string, xpReward: number) => void;
  onRecordAnswer: (isCorrect: boolean) => void;
}

type ArenaMode = 'pipelines' | 'incidents' | 'battle';

function createScrambledOrder(challenge: PipelineChallenge): PipelineStepItem[] {
  const copy = [...challenge.correctOrder];
  if (copy.length >= 4) {
    return [copy[2], copy[0], copy[3], copy[1], ...copy.slice(4)];
  }
  return copy.reverse();
}

export default function ArenaView({
  progress,
  onCompleteArenaItem,
  onRecordAnswer,
}: ArenaViewProps) {
  const [mode, setMode] = useState<ArenaMode>('pipelines');

  const [selectedPipeId, setSelectedPipeId] = useState(PIPELINE_CHALLENGES[0].id);
  const currentPipeline = useMemo(
    () => PIPELINE_CHALLENGES.find((p) => p.id === selectedPipeId) ?? PIPELINE_CHALLENGES[0],
    [selectedPipeId],
  );
  const [pipeItems, setPipeItems] = useState<PipelineStepItem[]>(() =>
    createScrambledOrder(PIPELINE_CHALLENGES[0]),
  );
  const [pipeChecked, setPipeChecked] = useState<boolean | null>(null);

  const [selectedIncidentId, setSelectedIncidentId] = useState(INCIDENT_SCENARIOS[0].id);
  const currentIncident = useMemo(
    () => INCIDENT_SCENARIOS.find((i) => i.id === selectedIncidentId) ?? INCIDENT_SCENARIOS[0],
    [selectedIncidentId],
  );
  const [incStepIndex, setIncStepIndex] = useState(0);
  const [incFeedback, setIncFeedback] = useState<{
    isOptimal: boolean;
    outcome: string;
    nextIndex?: number;
  } | null>(null);
  const [incResolved, setIncResolved] = useState(false);

  const [battleIndex, setBattleIndex] = useState(0);
  const [battleSelected, setBattleSelected] = useState<number | null>(null);
  const [battleSubmitted, setBattleSubmitted] = useState(false);

  const completedSet = new Set(progress.completedArenaIds);

  const handleSelectPipeline = (challenge: PipelineChallenge) => {
    setSelectedPipeId(challenge.id);
    setPipeItems(createScrambledOrder(challenge));
    setPipeChecked(null);
  };

  const movePipeItem = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= pipeItems.length) {
      return;
    }
    const next = [...pipeItems];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setPipeItems(next);
    setPipeChecked(null);
  };

  const checkPipelineOrder = () => {
    const isMatch = pipeItems.every(
      (item, idx) => item.id === currentPipeline.correctOrder[idx].id,
    );
    setPipeChecked(isMatch);
    onRecordAnswer(isMatch);
    if (isMatch) {
      onCompleteArenaItem(currentPipeline.id, currentPipeline.xpReward);
    }
  };

  const handleSelectIncident = (id: string) => {
    setSelectedIncidentId(id);
    setIncStepIndex(0);
    setIncFeedback(null);
    setIncResolved(false);
  };

  const handleChooseIncidentOption = (
    isOptimal: boolean,
    outcome: string,
    nextStepIndex?: number,
  ) => {
    if (incFeedback) {
      return;
    }
    onRecordAnswer(isOptimal);
    setIncFeedback({ isOptimal, outcome, nextIndex: nextStepIndex });
    if (nextStepIndex === undefined) {
      setIncResolved(true);
      onCompleteArenaItem(currentIncident.id, currentIncident.xpReward);
    }
  };

  const handleAdvanceIncident = () => {
    if (!incFeedback || incFeedback.nextIndex === undefined) {
      return;
    }
    setIncStepIndex(incFeedback.nextIndex);
    setIncFeedback(null);
  };

  const battleQuestion = TOOL_BATTLE_QUESTIONS[battleIndex];

  const handleBattleSubmit = () => {
    if (battleSelected === null || battleSubmitted) {
      return;
    }
    const isCorrect = battleSelected === battleQuestion.correctIndex;
    setBattleSubmitted(true);
    onRecordAnswer(isCorrect);
    if (isCorrect) {
      onCompleteArenaItem(battleQuestion.id, 60);
    }
  };

  return (
    <div className="space-y-8">
      {/* Banner */}
      <section className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-gradient-to-br from-white via-white to-pink-50/80 dark:from-zinc-900 dark:via-zinc-900 dark:to-pink-950/35 p-6 sm:p-8 shadow-xs">
        <div className="inline-flex items-center gap-2 rounded-full border border-pink-700/30 dark:border-pink-600/40 bg-pink-50 dark:bg-pink-950/50 px-3 py-1 text-xs font-bold text-pink-800 dark:text-pink-300">
          <Swords className="h-3.5 w-3.5 text-pink-700 dark:text-pink-400" aria-hidden="true" />
          Ops Arena • Hands-On Simulations
        </div>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
          Practice Pipelines, Tool Decisions &amp; 3 AM Incident Triage
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-zinc-700 dark:text-zinc-300">
          Turn theory into muscle memory. Order safe CI/CD pipelines, pick the right DevOps tool for
          real constraints, and resolve live production incidents.
        </p>

        {/* Mode Switcher */}
        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMode('pipelines')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition cursor-pointer ${
              mode === 'pipelines'
                ? 'bg-zinc-950 text-white dark:bg-pink-700 dark:text-white'
                : 'border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white'
            }`}
          >
            <GitBranch className="h-4 w-4" aria-hidden="true" />
            Pipeline Builder ({PIPELINE_CHALLENGES.length})
          </button>
          <button
            type="button"
            onClick={() => setMode('incidents')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition cursor-pointer ${
              mode === 'incidents'
                ? 'bg-pink-700 text-white'
                : 'border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white'
            }`}
          >
            <AlertOctagon className="h-4 w-4" aria-hidden="true" />
            3 AM Incident Triage ({INCIDENT_SCENARIOS.length})
          </button>
          <button
            type="button"
            onClick={() => setMode('battle')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition cursor-pointer ${
              mode === 'battle'
                ? 'bg-zinc-950 text-white dark:bg-pink-700 dark:text-white'
                : 'border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white'
            }`}
          >
            <Swords className="h-4 w-4" aria-hidden="true" />
            Rapid Tool Matchup ({TOOL_BATTLE_QUESTIONS.length})
          </button>
        </div>
      </section>

      {/* MODE 1: PIPELINE BUILDER */}
      {mode === 'pipelines' && (
        <section className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Select Pipeline Mission
            </h2>
            {PIPELINE_CHALLENGES.map((pipe) => {
              const cleared = completedSet.has(pipe.id);
              const active = pipe.id === currentPipeline.id;
              return (
                <button
                  key={pipe.id}
                  type="button"
                  onClick={() => handleSelectPipeline(pipe)}
                  className={`w-full rounded-2xl border p-4 text-left transition cursor-pointer ${
                    active
                      ? 'border-zinc-950 dark:border-pink-600 bg-pink-50/70 dark:bg-pink-950/30 ring-1 ring-pink-700/30'
                      : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 hover:border-zinc-400 dark:hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-pink-700 dark:text-pink-400">+{pipe.xpReward} XP</span>
                    {cleared && (
                      <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Cleared
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1.5 text-sm font-extrabold text-zinc-950 dark:text-white">
                    {pipe.title}
                  </h3>
                  <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                    {pipe.description}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-2 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/80 p-5 sm:p-6 space-y-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-zinc-950 dark:text-white">
                  {currentPipeline.title}
                </h2>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">
                  Use the Up/Down controls to arrange steps from top (first) to bottom (last).
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleSelectPipeline(currentPipeline)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 px-3 py-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Scramble
              </button>
            </div>

            <div className="space-y-2.5">
              {pipeItems.map((item, idx) => {
                const isRightSlot =
                  pipeChecked !== null && currentPipeline.correctOrder[idx].id === item.id;
                return (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 transition ${
                      pipeChecked === null
                        ? 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/70'
                        : isRightSlot
                          ? 'border-emerald-600/50 bg-emerald-50 dark:bg-emerald-500/10'
                          : 'border-pink-700/50 bg-pink-50 dark:bg-pink-950/35'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-zinc-950 dark:bg-zinc-800 px-2 py-0.5 text-xs font-bold text-white dark:text-zinc-300">
                          Stage {idx + 1}
                        </span>
                        <span className="text-sm font-bold text-zinc-950 dark:text-white">
                          {item.label}
                        </span>
                        <span className="rounded-md bg-pink-50 dark:bg-pink-950/60 px-2 py-0.5 text-[11px] font-semibold text-pink-800 dark:text-pink-300 border border-pink-700/20">
                          {item.tool}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">{item.hint}</p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => movePipeItem(idx, -1)}
                        aria-label={`Move ${item.label} up`}
                        className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 p-2 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-700 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowUp className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === pipeItems.length - 1}
                        onClick={() => movePipeItem(idx, 1)}
                        aria-label={`Move ${item.label} down`}
                        className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 p-2 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-700 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowDown className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {pipeChecked !== null && (
              <div
                className={`rounded-2xl border p-4 text-sm ${
                  pipeChecked
                    ? 'border-emerald-600/40 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-950 dark:text-emerald-100'
                    : 'border-pink-700/40 bg-pink-50 dark:bg-pink-950/35 text-pink-950 dark:text-pink-100'
                }`}
              >
                <p className="font-bold">
                  {pipeChecked
                    ? `Pipeline Green! +${currentPipeline.xpReward} XP`
                    : 'Stage order needs adjustment — check the highlighted slots above.'}
                </p>
                {pipeChecked && <p className="mt-1">{currentPipeline.whyThisOrder}</p>}
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={checkPipelineOrder}
                className="rounded-xl bg-zinc-950 dark:bg-pink-700 px-5 py-2.5 text-sm font-extrabold text-white hover:bg-zinc-800 dark:hover:bg-pink-600 transition cursor-pointer"
              >
                Run Pipeline Verification
              </button>
            </div>
          </div>
        </section>
      )}

      {/* MODE 2: 3 AM INCIDENT TRIAGE */}
      {mode === 'incidents' && (
        <section className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Active Pager Alerts
            </h2>
            {INCIDENT_SCENARIOS.map((inc) => {
              const cleared = completedSet.has(inc.id);
              const active = inc.id === currentIncident.id;
              return (
                <button
                  key={inc.id}
                  type="button"
                  onClick={() => handleSelectIncident(inc.id)}
                  className={`w-full rounded-2xl border p-4 text-left transition cursor-pointer ${
                    active
                      ? 'border-pink-700 bg-pink-50/70 dark:bg-pink-950/35 ring-1 ring-pink-700/30'
                      : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 hover:border-zinc-400 dark:hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="rounded-full bg-pink-700 px-2 py-0.5 text-white">
                      {inc.severity}
                    </span>
                    {cleared ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Resolved
                      </span>
                    ) : (
                      <span className="text-pink-700 dark:text-pink-400">+{inc.xpReward} XP</span>
                    )}
                  </div>
                  <h3 className="mt-2 text-sm font-extrabold text-zinc-950 dark:text-white">
                    {inc.title}
                  </h3>
                  <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">{inc.service}</p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-2 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/80 p-5 sm:p-6 space-y-5 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-pink-700 dark:text-pink-400">
                  <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                  {currentIncident.severity} • {currentIncident.service}
                </span>
                <h2 className="mt-1 text-xl font-extrabold text-zinc-950 dark:text-white">
                  {currentIncident.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => handleSelectIncident(currentIncident.id)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 px-3 py-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Restart
              </button>
            </div>

            {(() => {
              const step = currentIncident.steps[incStepIndex];
              return (
                <div className="space-y-4">
                  <p className="text-sm font-medium leading-relaxed text-zinc-800 dark:text-zinc-200">
                    {step.situation}
                  </p>

                  <div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                      <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                      Live Diagnostic Output
                    </span>
                    <pre className="overflow-x-auto rounded-2xl border border-zinc-800 bg-zinc-950 p-4 text-xs text-pink-300 leading-relaxed">
                      <code>{step.terminalLog}</code>
                    </pre>
                  </div>

                  <div className="space-y-2.5">
                    {step.options.map((opt) => (
                      <button
                        key={opt.label}
                        type="button"
                        disabled={incFeedback !== null}
                        onClick={() =>
                          handleChooseIncidentOption(opt.isOptimal, opt.outcome, opt.nextStepIndex)
                        }
                        className="flex w-full items-start justify-between gap-3 rounded-2xl border border-zinc-200 dark:border-zinc-700/80 bg-zinc-50 dark:bg-zinc-950/70 p-4 text-left text-sm text-zinc-800 dark:text-zinc-200 hover:border-pink-700 hover:bg-pink-50/40 dark:hover:bg-zinc-900 transition disabled:opacity-75 cursor-pointer disabled:cursor-default"
                      >
                        <span>{opt.label}</span>
                        <span className="shrink-0 rounded-lg bg-zinc-950 dark:bg-zinc-800 px-2.5 py-1 text-[11px] font-bold text-pink-300">
                          {opt.toolUsed}
                        </span>
                      </button>
                    ))}
                  </div>

                  {incFeedback && (
                    <div
                      className={`rounded-2xl border p-4 text-sm ${
                        incFeedback.isOptimal
                          ? 'border-emerald-600/40 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-950 dark:text-emerald-100'
                          : 'border-pink-700/40 bg-pink-50 dark:bg-pink-950/35 text-pink-950 dark:text-pink-100'
                      }`}
                    >
                      <p className="font-bold">
                        {incFeedback.isOptimal ? 'Optimal SRE Action!' : 'Suboptimal Move:'}
                      </p>
                      <p className="mt-1">{incFeedback.outcome}</p>

                      {incFeedback.nextIndex !== undefined && (
                        <button
                          type="button"
                          onClick={handleAdvanceIncident}
                          className="mt-3 rounded-xl bg-zinc-950 dark:bg-pink-700 px-4 py-2 text-xs font-extrabold text-white hover:bg-zinc-800 dark:hover:bg-pink-600 cursor-pointer"
                        >
                          Proceed to Next Step →
                        </button>
                      )}
                    </div>
                  )}

                  {incResolved && (
                    <div className="rounded-2xl border border-pink-700/35 bg-pink-50 dark:bg-pink-950/30 p-4 text-sm">
                      <p className="font-extrabold text-pink-800 dark:text-pink-300">
                        Incident Mitigated! (+{currentIncident.xpReward} XP) — Blameless Postmortem
                      </p>
                      <p className="mt-1 text-zinc-800 dark:text-zinc-200">
                        {currentIncident.postmortemTakeaway}
                      </p>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        </section>
      )}

      {/* MODE 3: RAPID TOOL MATCHUP */}
      {mode === 'battle' && (
        <section className="mx-auto max-w-3xl rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/80 p-6 space-y-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-zinc-500 dark:text-zinc-400">
            <span>
              Constraint Challenge {battleIndex + 1} of {TOOL_BATTLE_QUESTIONS.length}
            </span>
            {completedSet.has(battleQuestion.id) && (
              <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Already Cleared (+60 XP)
              </span>
            )}
          </div>

          <h2 className="text-lg font-extrabold leading-relaxed text-zinc-950 dark:text-white">
            {battleQuestion.prompt}
          </h2>

          <div className="grid gap-3 sm:grid-cols-2">
            {battleQuestion.options.map((opt, idx) => {
              const isSelected = battleSelected === idx;
              const isCorrect = idx === battleQuestion.correctIndex;
              let cls =
                'border-zinc-200 dark:border-zinc-700/80 bg-zinc-50 dark:bg-zinc-950/70 text-zinc-800 dark:text-zinc-200 hover:border-pink-700/60';
              if (battleSubmitted) {
                if (isCorrect)
                  cls =
                    'border-emerald-600/60 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-950 dark:text-emerald-100';
                else if (isSelected)
                  cls =
                    'border-pink-700/60 bg-pink-50 dark:bg-pink-950/40 text-pink-950 dark:text-pink-100';
              } else if (isSelected) {
                cls =
                  'border-zinc-950 dark:border-pink-500 bg-zinc-950 text-white dark:bg-pink-700/25 dark:text-white';
              }

              return (
                <button
                  key={opt}
                  type="button"
                  disabled={battleSubmitted}
                  onClick={() => setBattleSelected(idx)}
                  className={`flex items-center justify-between rounded-2xl border p-4 text-left text-sm font-semibold transition cursor-pointer disabled:cursor-default ${cls}`}
                >
                  <span>{opt}</span>
                  {battleSubmitted && isCorrect && (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  )}
                  {battleSubmitted && isSelected && !isCorrect && (
                    <XCircle className="h-5 w-5 text-pink-700 dark:text-pink-400" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>

          {battleSubmitted && (
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950/80 p-4 text-sm text-zinc-800 dark:text-zinc-200">
              <span className="font-bold text-pink-700 dark:text-pink-300">Why this tool fits: </span>
              {battleQuestion.explanation}
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => {
                setBattleIndex(
                  (prev) => (prev - 1 + TOOL_BATTLE_QUESTIONS.length) % TOOL_BATTLE_QUESTIONS.length,
                );
                setBattleSelected(null);
                setBattleSubmitted(false);
              }}
              className="rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 px-4 py-2 text-xs font-bold text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white cursor-pointer"
            >
              ← Previous
            </button>

            {!battleSubmitted ? (
              <button
                type="button"
                disabled={battleSelected === null}
                onClick={handleBattleSubmit}
                className="rounded-xl bg-zinc-950 dark:bg-pink-700 px-5 py-2 text-sm font-extrabold text-white hover:bg-zinc-800 dark:hover:bg-pink-600 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                Lock In Tool
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setBattleIndex((prev) => (prev + 1) % TOOL_BATTLE_QUESTIONS.length);
                  setBattleSelected(null);
                  setBattleSubmitted(false);
                }}
                className="rounded-xl bg-pink-700 px-5 py-2 text-sm font-extrabold text-white hover:bg-pink-600 cursor-pointer"
              >
                Next Scenario →
              </button>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
