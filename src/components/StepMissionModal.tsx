import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Compass,
  Copy,
  Lightbulb,
  Sparkles,
  Terminal,
  X,
  XCircle,
} from 'lucide-react';
import { DEVOPS_TOOLS } from '../data/tools';
import type { RoadmapStep } from '../types/game';
import { safeCopyText } from '../utils/sanitize';

interface StepMissionModalProps {
  step: RoadmapStep;
  isCompleted: boolean;
  onClose: () => void;
  onRecordAnswer: (isCorrect: boolean) => void;
  onCompleteStep: (step: RoadmapStep) => void;
  onOpenToolInCodex: (toolId: string) => void;
}

export function StepMissionModal({
  step,
  isCompleted,
  onClose,
  onRecordAnswer,
  onCompleteStep,
  onOpenToolInCodex,
}: StepMissionModalProps) {
  const [tab, setTab] = useState<'briefing' | 'challenge'>('briefing');
  const [qIndex, setQIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [correctInRun, setCorrectInRun] = useState(0);
  const [runFinished, setRunFinished] = useState(false);
  const [copied, setCopied] = useState(false);

  const currentQuestion = step.questions[qIndex];
  const linkedTools = DEVOPS_TOOLS.filter((tool) => step.toolIds.includes(tool.id));

  const handleCopyCommand = async () => {
    const ok = await safeCopyText(step.commandExample);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleSubmitAnswer = () => {
    if (selectedOption === null || submitted) {
      return;
    }
    const isCorrect = selectedOption === currentQuestion.correctIndex;
    setSubmitted(true);
    if (isCorrect) {
      setCorrectInRun((prev) => prev + 1);
    }
    onRecordAnswer(isCorrect);
  };

  const handleNextQuestion = () => {
    if (qIndex + 1 < step.questions.length) {
      setQIndex((prev) => prev + 1);
      setSelectedOption(null);
      setSubmitted(false);
    } else {
      setRunFinished(true);
      const passedAll = correctInRun === step.questions.length;
      if (passedAll || correctInRun >= 1) {
        onCompleteStep(step);
      }
    }
  };

  const handleRestartQuiz = () => {
    setQIndex(0);
    setSelectedOption(null);
    setSubmitted(false);
    setCorrectInRun(0);
    setRunFinished(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/75 p-3 sm:p-6 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mission-modal-title"
    >
      <div className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 px-5 py-4 sm:px-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="rounded-full bg-zinc-950 text-white dark:bg-zinc-800 dark:text-zinc-200 px-2.5 py-0.5">
                Step {step.stepNumber} • ~{step.estimatedMinutes} min
              </span>
              <span className="rounded-full bg-pink-50 dark:bg-pink-950/70 px-2.5 py-0.5 text-pink-800 dark:text-pink-300 border border-pink-700/25 dark:border-pink-600/40">
                +{step.xpReward} XP
              </span>
              {isCompleted && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 text-emerald-700 dark:text-emerald-300 border border-emerald-600/25">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Completed
                </span>
              )}
            </div>
            <h2
              id="mission-modal-title"
              className="mt-2 text-xl font-extrabold text-zinc-950 dark:text-white"
            >
              {step.title}
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">{step.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close mission dialog"
            className="rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 p-2 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 hover:text-zinc-950 dark:hover:text-white transition cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Sub-tabs */}
        <div className="flex gap-2 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50 px-5 py-2.5 sm:px-6">
          <button
            type="button"
            onClick={() => setTab('briefing')}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-sm font-semibold transition cursor-pointer ${
              tab === 'briefing'
                ? 'bg-zinc-950 text-white dark:bg-pink-700 dark:text-white'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
            }`}
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            1. SWE → DevOps Briefing
          </button>
          <button
            type="button"
            onClick={() => setTab('challenge')}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-sm font-semibold transition cursor-pointer ${
              tab === 'challenge'
                ? 'bg-pink-700 text-white dark:bg-pink-700 dark:text-white'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
            }`}
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            2. Scenario Challenge ({step.questions.length})
          </button>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto px-5 py-5 sm:px-6 space-y-5">
          {tab === 'briefing' ? (
            <>
              {/* SWE Mental Model Bridge */}
              <div className="rounded-2xl border border-pink-700/25 dark:border-pink-600/35 bg-pink-50/70 dark:bg-pink-950/30 p-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-pink-800 dark:text-pink-300">
                  <Lightbulb className="h-4 w-4" aria-hidden="true" />
                  Software Engineer Mental Model Bridge
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-800 dark:text-zinc-200">
                  {step.sweBridge}
                </p>
              </div>

              {/* Key Concepts */}
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
                  Core Mechanics to Master
                </h3>
                <ul className="mt-2.5 space-y-2">
                  {step.keyConcepts.map((concept) => (
                    <li
                      key={concept}
                      className="flex items-start gap-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 px-3.5 py-2.5 text-sm text-zinc-800 dark:text-zinc-200"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-pink-700 dark:text-pink-400"
                        aria-hidden="true"
                      />
                      <span>{concept}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* When to Apply */}
              <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100/80 dark:bg-zinc-950/60 p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-200">
                  When You Use This in Real Life
                </h3>
                <p className="mt-1 text-sm text-zinc-700 dark:text-zinc-300">{step.whenToApply}</p>
              </div>

              {/* Command Example */}
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                    <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                    Essential Command Pattern
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyCommand}
                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-2.5 py-1 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
                <pre className="mt-2 overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-950 p-3.5 text-xs sm:text-sm text-pink-300">
                  <code>{step.commandExample}</code>
                </pre>
              </div>

              {/* Linked Tools */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                  Tools Used in This Step (Click to Inspect in Codex)
                </h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {linkedTools.map((tool) => (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => onOpenToolInCodex(tool.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 px-3 py-1.5 text-xs font-semibold text-pink-800 dark:text-pink-300 hover:border-pink-700 hover:bg-pink-50 dark:hover:bg-zinc-700 transition cursor-pointer"
                    >
                      <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                      {tool.name}
                    </button>
                  ))}
                </div>
              </div>
            </>
          ) : runFinished ? (
            <div className="rounded-2xl border border-pink-700/30 bg-pink-50 dark:bg-pink-950/30 p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-pink-700 text-white">
                <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
              </div>
              <h3 className="mt-3 text-xl font-extrabold text-zinc-950 dark:text-white">
                {correctInRun === step.questions.length
                  ? 'Perfect Deployment! Step Mastered'
                  : 'Step Cleared!'}
              </h3>
              <p className="mt-1.5 text-sm text-zinc-700 dark:text-zinc-300">
                You answered {correctInRun} of {step.questions.length} scenarios correctly.
                {!isCompleted && ' Your step XP and progression have been awarded!'}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={handleRestartQuiz}
                  className="rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-4 py-2 text-sm font-semibold text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-700 cursor-pointer"
                >
                  Replay Challenge
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl bg-zinc-950 dark:bg-pink-700 px-5 py-2 text-sm font-bold text-white hover:bg-zinc-800 dark:hover:bg-pink-600 cursor-pointer"
                >
                  Back to Roadmap
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                <span>
                  Scenario {qIndex + 1} of {step.questions.length}
                </span>
                <span>Score: {correctInRun} correct</span>
              </div>

              <p className="text-base font-semibold leading-relaxed text-zinc-950 dark:text-white">
                {currentQuestion.prompt}
              </p>

              {currentQuestion.contextCode && (
                <pre className="overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-950 p-3 text-xs text-pink-200">
                  <code>{currentQuestion.contextCode}</code>
                </pre>
              )}

              <div className="space-y-2.5" role="radiogroup" aria-label="Scenario answers">
                {currentQuestion.options.map((option, idx) => {
                  const isSelected = selectedOption === idx;
                  const isCorrect = idx === currentQuestion.correctIndex;
                  let cardStyle =
                    'border-zinc-200 dark:border-zinc-700/80 bg-zinc-50 dark:bg-zinc-950/60 text-zinc-800 dark:text-zinc-200 hover:border-pink-700/60';
                  if (submitted) {
                    if (isCorrect) {
                      cardStyle =
                        'border-emerald-600/60 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-950 dark:text-emerald-100';
                    } else if (isSelected && !isCorrect) {
                      cardStyle =
                        'border-pink-700/70 bg-pink-50 dark:bg-pink-950/50 text-pink-950 dark:text-pink-100';
                    } else {
                      cardStyle =
                        'border-zinc-200 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-950/40 text-zinc-400';
                    }
                  } else if (isSelected) {
                    cardStyle =
                      'border-zinc-950 dark:border-pink-500 bg-zinc-950 text-white dark:bg-pink-700/20 dark:text-white ring-1 ring-pink-700/40';
                  }

                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={submitted}
                      onClick={() => setSelectedOption(idx)}
                      className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left text-sm transition cursor-pointer disabled:cursor-default ${cardStyle}`}
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current text-xs font-bold">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="flex-1">{option}</span>
                      {submitted && isCorrect && (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                      )}
                      {submitted && isSelected && !isCorrect && (
                        <XCircle className="h-5 w-5 shrink-0 text-pink-700 dark:text-pink-400" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div
                  className={`rounded-xl border p-4 text-sm ${
                    selectedOption === currentQuestion.correctIndex
                      ? 'border-emerald-600/30 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-950 dark:text-emerald-100'
                      : 'border-pink-700/30 bg-pink-50 dark:bg-pink-950/35 text-pink-950 dark:text-pink-100'
                  }`}
                >
                  <p className="font-bold">
                    {selectedOption === currentQuestion.correctIndex
                      ? 'Spot on! (+35 XP)'
                      : 'Not quite — here is why:'}
                  </p>
                  <p className="mt-1">{currentQuestion.explanation}</p>
                  {currentQuestion.toolTip && (
                    <p className="mt-2 text-xs font-semibold text-pink-800 dark:text-pink-300">
                      Pro tip: {currentQuestion.toolTip}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/95 px-5 py-3.5 sm:px-6">
          {tab === 'briefing' ? (
            <>
              <span className="text-xs text-zinc-600 dark:text-zinc-400">
                Read the bridge, then clear the challenge to unlock XP.
              </span>
              <button
                type="button"
                onClick={() => setTab('challenge')}
                className="inline-flex items-center gap-2 rounded-xl bg-pink-700 px-4 py-2 text-sm font-bold text-white hover:bg-pink-600 transition cursor-pointer"
              >
                Start Challenge
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </>
          ) : runFinished ? (
            <span className="text-xs text-zinc-600 dark:text-zinc-400">Mission complete.</span>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setTab('briefing')}
                className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white cursor-pointer"
              >
                ← Review Briefing
              </button>
              {!submitted ? (
                <button
                  type="button"
                  disabled={selectedOption === null}
                  onClick={handleSubmitAnswer}
                  className="rounded-xl bg-zinc-950 dark:bg-pink-700 px-5 py-2 text-sm font-bold text-white hover:bg-zinc-800 dark:hover:bg-pink-600 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                >
                  Check Answer
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="inline-flex items-center gap-2 rounded-xl bg-pink-700 px-5 py-2 text-sm font-bold text-white hover:bg-pink-600 transition cursor-pointer"
                >
                  {qIndex + 1 < step.questions.length ? 'Next Scenario' : 'Finish Step'}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
