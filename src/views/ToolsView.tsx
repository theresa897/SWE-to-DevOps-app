import { useMemo, useState } from 'react';
import {
  Ban,
  Check,
  CheckCircle2,
  Compass,
  Copy,
  Lightbulb,
  Search,
  Sparkles,
} from 'lucide-react';
import { DEVOPS_TOOLS, TOOL_CATEGORIES, TOOL_DECISION_RULES } from '../data/tools';
import type { DevOpsTool, PlayerProgress, ToolCategory } from '../types/game';
import { safeCopyText } from '../utils/sanitize';

interface ToolsViewProps {
  progress: PlayerProgress;
  highlightedToolId: string | null;
  onClearHighlight: () => void;
  onMarkToolReviewed: (toolId: string) => void;
}

export default function ToolsView({
  progress,
  highlightedToolId,
  onClearHighlight,
  onMarkToolReviewed,
}: ToolsViewProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<ToolCategory | 'all'>('all');
  const [complexity, setComplexity] = useState<'all' | DevOpsTool['complexity']>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const reviewedSet = new Set(progress.reviewedToolIds);
  const toolMap = useMemo(() => new Map(DEVOPS_TOOLS.map((t) => [t.id, t])), []);

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DEVOPS_TOOLS.filter((tool) => {
      if (category !== 'all' && tool.category !== category) {
        return false;
      }
      if (complexity !== 'all' && tool.complexity !== complexity) {
        return false;
      }
      if (!q) {
        return true;
      }
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.tagline.toLowerCase().includes(q) ||
        tool.sweBridge.toLowerCase().includes(q) ||
        tool.alternatives.some((alt) => alt.toLowerCase().includes(q)) ||
        tool.whenToUse.some((item) => item.toLowerCase().includes(q))
      );
    }).sort((a, b) => {
      if (highlightedToolId) {
        if (a.id === highlightedToolId) return -1;
        if (b.id === highlightedToolId) return 1;
      }
      return a.stageOrder - b.stageOrder;
    });
  }, [query, category, complexity, highlightedToolId]);

  const handleCopy = async (id: string, snippet: string) => {
    const ok = await safeCopyText(snippet);
    if (ok) {
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-gradient-to-br from-white via-white to-pink-50/80 dark:from-zinc-900 dark:via-zinc-900 dark:to-pink-950/30 p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-pink-700/30 dark:border-pink-600/40 bg-pink-50 dark:bg-pink-950/50 px-3 py-1 text-xs font-bold text-pink-800 dark:text-pink-300">
              <Compass className="h-3.5 w-3.5 text-pink-700 dark:text-pink-400" aria-hidden="true" />
              Tool Codex &amp; Decision Matrix • {reviewedSet.size}/{DEVOPS_TOOLS.length} Reviewed
            </div>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
              DevOps Tools &amp; Exactly When to Use Them
            </h1>
            <p className="mt-2 max-w-3xl text-sm text-zinc-700 dark:text-zinc-300">
              Don’t memorize 50 logos blindly. Every DevOps tool solves a specific constraint — and
              has clear moments when you should{' '}
              <strong className="text-zinc-950 dark:text-white">skip it</strong> for a simpler
              option. Review tools to earn +15 XP each.
            </p>
          </div>
        </div>
      </section>

      {/* "When to Use What" Quick Decision Matrix */}
      <section aria-labelledby="decision-matrix-heading" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 id="decision-matrix-heading" className="text-lg font-extrabold text-zinc-950 dark:text-white">
            Decision Playbook: Which Tool Fits Your Constraint?
          </h2>
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400 hidden sm:inline">
            Real-world architectural trade-offs
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {TOOL_DECISION_RULES.map((rule) => (
            <article
              key={rule.id}
              className="flex flex-col justify-between rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/80 p-4 shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-zinc-950 dark:bg-pink-950/60 px-2.5 py-0.5 text-[11px] font-bold text-white dark:text-pink-300 border border-zinc-950 dark:border-pink-700/40">
                    {rule.teamScale}
                  </span>
                </div>
                <h3 className="mt-2.5 text-sm font-bold text-zinc-950 dark:text-white">
                  {rule.need}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
                  {rule.reasoning}
                </p>
              </div>

              <div className="mt-4 space-y-2 border-t border-zinc-200 dark:border-zinc-800 pt-3 text-xs">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">Use:</span>
                  {rule.recommendedToolIds.map((tid) => (
                    <button
                      key={tid}
                      type="button"
                      onClick={() => {
                        setCategory('all');
                        setComplexity('all');
                        setQuery(toolMap.get(tid)?.name ?? '');
                      }}
                      className="rounded-md bg-zinc-950 dark:bg-pink-700 px-2 py-0.5 font-semibold text-white hover:bg-pink-700 dark:hover:bg-pink-600 transition cursor-pointer"
                    >
                      {toolMap.get(tid)?.name ?? tid}
                    </button>
                  ))}
                </div>
                {rule.avoidToolIds.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-bold text-pink-700 dark:text-pink-400">
                      Skip / Not needed:
                    </span>
                    {rule.avoidToolIds.map((tid) => (
                      <span
                        key={tid}
                        className="rounded-md bg-pink-50 dark:bg-pink-950/50 px-2 py-0.5 font-medium text-pink-800 dark:text-pink-300 border border-pink-700/20"
                      >
                        {toolMap.get(tid)?.name ?? tid}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Search & Filters */}
      <section aria-label="Filter DevOps tools" className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                onClearHighlight();
                setQuery(e.target.value);
              }}
              placeholder="Search tools, alternatives, or scenarios (e.g. Terraform, Docker, OIDC, logs)..."
              aria-label="Search DevOps tools"
              className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 py-2.5 pl-10 pr-4 text-sm text-zinc-950 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:border-pink-700 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5">
            {(['all', 'Starter', 'Core', 'Advanced'] as const).map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setComplexity(level)}
                className={`rounded-xl px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                  complexity === level
                    ? 'bg-zinc-950 text-white dark:bg-pink-700 dark:text-white'
                    : 'border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white'
                }`}
              >
                {level === 'all' ? 'All Levels' : level}
              </button>
            ))}
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              category === 'all'
                ? 'bg-pink-700 text-white'
                : 'border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
            }`}
          >
            All Categories ({DEVOPS_TOOLS.length})
          </button>
          {TOOL_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                category === cat.id
                  ? 'bg-pink-700 text-white'
                  : 'border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
              }`}
            >
              {cat.shortLabel}
            </button>
          ))}
        </div>
      </section>

      {/* Tool Cards Grid */}
      <section aria-label="DevOps Tools Catalog">
        {filteredTools.length === 0 ? (
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-8 text-center">
            <p className="text-sm text-zinc-600 dark:text-zinc-300">
              No DevOps tools matched your current filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategory('all');
                setComplexity('all');
                onClearHighlight();
              }}
              className="mt-3 rounded-xl bg-zinc-950 dark:bg-pink-700 px-4 py-2 text-xs font-bold text-white hover:bg-zinc-800 dark:hover:bg-pink-600 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-2">
            {filteredTools.map((tool) => {
              const isReviewed = reviewedSet.has(tool.id);
              const isHighlighted = highlightedToolId === tool.id;
              return (
                <article
                  key={tool.id}
                  className={`flex flex-col justify-between rounded-2xl border bg-white dark:bg-zinc-900/80 p-5 shadow-xs transition ${
                    isHighlighted
                      ? 'border-pink-700 ring-2 ring-pink-700/30'
                      : isReviewed
                        ? 'border-pink-700/45'
                        : 'border-zinc-200 dark:border-zinc-800'
                  }`}
                >
                  <div className="space-y-4">
                    {/* Card Top */}
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                          <span className="rounded-full bg-zinc-950 dark:bg-zinc-800 px-2.5 py-0.5 text-white dark:text-zinc-300">
                            Stage {tool.stageOrder}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 ${
                              tool.complexity === 'Starter'
                                ? 'bg-pink-50 text-pink-800 dark:bg-pink-950/60 dark:text-pink-300'
                                : tool.complexity === 'Core'
                                  ? 'bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200'
                                  : 'bg-pink-700 text-white'
                            }`}
                          >
                            {tool.complexity}
                          </span>
                        </div>
                        <h3 className="mt-2 text-lg font-extrabold text-zinc-950 dark:text-white">
                          {tool.name}
                        </h3>
                        <p className="mt-0.5 text-sm text-zinc-600 dark:text-zinc-300">
                          {tool.tagline}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => onMarkToolReviewed(tool.id)}
                        disabled={isReviewed}
                        className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                          isReviewed
                            ? 'bg-pink-700 text-white cursor-default'
                            : 'bg-zinc-950 dark:bg-pink-950/60 text-white dark:text-pink-300 border border-zinc-950 dark:border-pink-700/50 hover:bg-pink-700 cursor-pointer'
                        }`}
                      >
                        {isReviewed ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Reviewed
                          </>
                        ) : (
                          <>
                            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                            Mark +15 XP
                          </>
                        )}
                      </button>
                    </div>

                    {/* SWE Bridge */}
                    <div className="rounded-xl border border-pink-700/20 dark:border-pink-700/35 bg-pink-50/70 dark:bg-pink-950/30 px-3.5 py-2.5 text-xs text-zinc-800 dark:text-zinc-200">
                      <span className="inline-flex items-center gap-1.5 font-bold text-pink-800 dark:text-pink-300">
                        <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                        SWE Bridge:
                      </span>{' '}
                      {tool.sweBridge}
                    </div>

                    {/* When to Use / Skip */}
                    <div className="grid gap-3 sm:grid-cols-2 text-xs">
                      <div className="rounded-xl border border-emerald-600/20 bg-emerald-50/60 dark:bg-emerald-500/5 p-3">
                        <span className="font-bold text-emerald-800 dark:text-emerald-400">
                          When to use it
                        </span>
                        <ul className="mt-1.5 space-y-1.5 text-zinc-700 dark:text-zinc-300">
                          {tool.whenToUse.map((item) => (
                            <li key={item} className="flex items-start gap-1.5">
                              <CheckCircle2
                                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700 dark:text-emerald-400"
                                aria-hidden="true"
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-xl border border-pink-700/20 bg-pink-50/60 dark:bg-pink-950/25 p-3">
                        <span className="font-bold text-pink-800 dark:text-pink-400">
                          When NOT to use / Limits
                        </span>
                        <ul className="mt-1.5 space-y-1.5 text-zinc-700 dark:text-zinc-300">
                          {tool.whenNotToUse.map((item) => (
                            <li key={item} className="flex items-start gap-1.5">
                              <Ban
                                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-pink-700 dark:text-pink-400"
                                aria-hidden="true"
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Snippet */}
                    <div>
                      <div className="flex items-center justify-between text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 mb-1">
                        <span>Example Config / CLI</span>
                        <button
                          type="button"
                          onClick={() => handleCopy(tool.id, tool.snippet)}
                          className="inline-flex items-center gap-1 text-zinc-700 dark:text-zinc-300 hover:text-pink-700 dark:hover:text-white cursor-pointer"
                        >
                          {copiedId === tool.id ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" aria-hidden="true" />
                              Copy
                            </>
                          )}
                        </button>
                      </div>
                      <pre className="overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-950 p-3 text-xs text-pink-300">
                        <code>{tool.snippet}</code>
                      </pre>
                    </div>
                  </div>

                  {/* Alternatives */}
                  <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-zinc-200 dark:border-zinc-800 pt-3 text-xs">
                    <span className="font-semibold text-zinc-500 dark:text-zinc-400">
                      Alternatives:
                    </span>
                    {tool.alternatives.map((alt) => (
                      <span
                        key={alt}
                        className="rounded-md bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 text-zinc-800 dark:text-zinc-300"
                      >
                        {alt}
                      </span>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
