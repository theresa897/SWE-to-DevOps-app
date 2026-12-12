import { BADGE_DEFINITIONS, INCIDENT_SCENARIOS, PIPELINE_CHALLENGES, TOOL_BATTLE_QUESTIONS } from '../data/arena';
import { ALL_ROADMAP_STEPS, ROADMAP_STAGES } from '../data/roadmap';
import { DEVOPS_TOOLS } from '../data/tools';
import type { PlayerProgress } from '../types/game';
import { isSafePlainObject, sanitizeCallsign } from './sanitize';

const STORAGE_KEY = 'opsquest_progress_v1';
const CURRENT_VERSION = 1;

const VALID_STEP_IDS = new Set(ALL_ROADMAP_STEPS.map((s) => s.id));
const VALID_TOOL_IDS = new Set(DEVOPS_TOOLS.map((t) => t.id));
const VALID_BADGE_IDS = new Set(BADGE_DEFINITIONS.map((b) => b.id));
const VALID_ARENA_IDS = new Set([
  ...PIPELINE_CHALLENGES.map((p) => p.id),
  ...INCIDENT_SCENARIOS.map((i) => i.id),
  ...TOOL_BATTLE_QUESTIONS.map((q) => q.id),
]);

export function createInitialProgress(): PlayerProgress {
  return {
    version: CURRENT_VERSION,
    theme: 'light',
    callsign: 'SWE Explorer',
    hasSetName: false,
    xp: 0,
    streak: 0,
    bestStreak: 0,
    explorerMode: false,
    completedStepIds: [],
    reviewedToolIds: [],
    completedArenaIds: [],
    unlockedBadgeIds: [],
    correctAnswersCount: 0,
    totalAnswersCount: 0,
    lastActiveIso: new Date().toISOString(),
  };
}

function filterStringArray(input: unknown, allowedSet: Set<string>): string[] {
  if (!Array.isArray(input)) {
    return [];
  }
  const unique = new Set<string>();
  for (const item of input) {
    if (typeof item === 'string' && allowedSet.has(item)) {
      unique.add(item);
    }
  }
  return Array.from(unique);
}

function clampInt(value: unknown, min: number, max: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return min;
  }
  return Math.min(max, Math.max(min, Math.floor(value)));
}

/**
 * Validates and sanitizes parsed JSON before accepting it into app state.
 * Protects against corrupted storage, tampered imports, and prototype pollution.
 */
export function validateProgressPayload(raw: unknown): PlayerProgress | null {
  if (!isSafePlainObject(raw)) {
    return null;
  }

  const base = createInitialProgress();
  const theme = raw.theme === 'dark' ? 'dark' : 'light';
  const callsign = typeof raw.callsign === 'string' ? sanitizeCallsign(raw.callsign) : base.callsign;
  const hasSetName = typeof raw.hasSetName === 'boolean' ? raw.hasSetName : false;
  const xp = clampInt(raw.xp, 0, 100000);
  const streak = clampInt(raw.streak, 0, 1000);
  const bestStreak = Math.max(streak, clampInt(raw.bestStreak, 0, 1000));
  const explorerMode = typeof raw.explorerMode === 'boolean' ? raw.explorerMode : false;

  const completedStepIds = filterStringArray(raw.completedStepIds, VALID_STEP_IDS);
  const reviewedToolIds = filterStringArray(raw.reviewedToolIds, VALID_TOOL_IDS);
  const completedArenaIds = filterStringArray(raw.completedArenaIds, VALID_ARENA_IDS);
  const unlockedBadgeIds = filterStringArray(raw.unlockedBadgeIds, VALID_BADGE_IDS);

  const totalAnswersCount = clampInt(raw.totalAnswersCount, 0, 100000);
  const correctAnswersCount = clampInt(raw.correctAnswersCount, 0, totalAnswersCount);

  const lastActiveIso =
    typeof raw.lastActiveIso === 'string' && !Number.isNaN(Date.parse(raw.lastActiveIso))
      ? raw.lastActiveIso
      : base.lastActiveIso;

  return computeDerivedBadges({
    version: CURRENT_VERSION,
    theme,
    callsign,
    hasSetName,
    xp,
    streak,
    bestStreak,
    explorerMode,
    completedStepIds,
    reviewedToolIds,
    completedArenaIds,
    unlockedBadgeIds,
    correctAnswersCount,
    totalAnswersCount,
    lastActiveIso,
  });
}

export function computeDerivedBadges(progress: PlayerProgress): PlayerProgress {
  const badges = new Set(progress.unlockedBadgeIds);
  const completedSteps = new Set(progress.completedStepIds);

  for (const stage of ROADMAP_STAGES) {
    if (stage.steps.every((st) => completedSteps.has(st.id))) {
      badges.add(`badge-stage-${stage.order}`);
    }
  }

  if (progress.reviewedToolIds.length >= 12) {
    badges.add('badge-tool-scholar');
  }

  if (INCIDENT_SCENARIOS.some((i) => progress.completedArenaIds.includes(i.id))) {
    badges.add('badge-incident-hero');
  }

  if (progress.bestStreak >= 5) {
    badges.add('badge-streak-5');
  }

  return {
    ...progress,
    unlockedBadgeIds: Array.from(badges),
  };
}

export function loadProgress(): PlayerProgress {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return createInitialProgress();
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw || raw.length > 50000) {
      return createInitialProgress();
    }
    const parsed: unknown = JSON.parse(raw);
    return validateProgressPayload(parsed) ?? createInitialProgress();
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(progress: PlayerProgress): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    const normalized = computeDerivedBadges(progress);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // Storage might be disabled or full in private browsing; ignore gracefully.
  }
}
