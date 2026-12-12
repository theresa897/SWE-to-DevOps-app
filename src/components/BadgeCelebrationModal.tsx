import {
  Award,
  Cloud,
  Compass,
  Container,
  Flame,
  GitBranch,
  Server,
  Shield,
  Sparkles,
  Star,
  Terminal,
} from 'lucide-react';
import type { BadgeDefinition } from '../types/game';

interface BadgeCelebrationModalProps {
  badge: BadgeDefinition;
  playerName: string;
  onClose: () => void;
}

const BADGE_ICONS: Record<BadgeDefinition['iconKey'], typeof Terminal> = {
  terminal: Terminal,
  git: GitBranch,
  container: Container,
  workflow: GitBranch,
  cloud: Cloud,
  server: Server,
  compass: Compass,
  shield: Shield,
  flame: Flame,
  award: Award,
};

export function BadgeCelebrationModal({
  badge,
  playerName,
  onClose,
}: BadgeCelebrationModalProps) {
  const Icon = BADGE_ICONS[badge.iconKey];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="badge-earned-title"
    >
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border-2 border-pink-700/50 bg-white dark:bg-zinc-900 p-6 sm:p-8 text-center shadow-2xl animate-badge-pop">
        {/* Animated Star Burst Cluster */}
        <div className="relative mx-auto flex h-32 w-48 items-center justify-center">
          <Star
            className="absolute left-4 top-2 h-6 w-6 fill-pink-600 text-pink-600 animate-star-twinkle"
            aria-hidden="true"
          />
          <Star
            className="absolute right-5 top-1 h-7 w-7 fill-amber-400 text-amber-500 animate-star-burst"
            aria-hidden="true"
          />
          <Star
            className="absolute left-1 bottom-4 h-5 w-5 fill-amber-400 text-amber-500 animate-star-burst"
            aria-hidden="true"
          />
          <Star
            className="absolute right-2 bottom-5 h-6 w-6 fill-pink-700 text-pink-700 animate-star-twinkle"
            aria-hidden="true"
          />
          <Sparkles
            className="absolute left-10 bottom-0 h-5 w-5 text-pink-600 animate-star-twinkle"
            aria-hidden="true"
          />
          <Sparkles
            className="absolute right-11 top-0 h-5 w-5 text-amber-500 animate-star-twinkle"
            aria-hidden="true"
          />

          <div className="relative flex h-24 w-24 items-center justify-center rounded-3xl bg-zinc-950 dark:bg-pink-700 text-white shadow-xl ring-4 ring-pink-700/30 animate-star-burst">
            <Icon className="h-12 w-12 text-pink-400 dark:text-white" aria-hidden="true" />
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-pink-50 dark:bg-pink-950/60 border border-pink-700/30 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-pink-800 dark:text-pink-300">
          {badge.stageOrder ? `Level ${badge.stageOrder} Complete` : 'Achievement Unlocked'}
        </span>

        <h2
          id="badge-earned-title"
          className="mt-3 text-2xl font-extrabold text-zinc-950 dark:text-white"
        >
          Badge Earned: {badge.name}
        </h2>

        <p className="mt-2 text-base font-medium text-zinc-700 dark:text-zinc-200">
          Great job, <span className="font-extrabold text-pink-700 dark:text-pink-400">{playerName}</span>!{' '}
          {badge.description}
        </p>

        <div className="mt-5 flex items-center justify-center gap-1.5 text-amber-500" aria-hidden="true">
          {[1, 2, 3, 4, 5].map((n) => (
            <Star key={n} className="h-5 w-5 fill-amber-400 text-amber-500 animate-star-burst" />
          ))}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full rounded-xl bg-zinc-950 dark:bg-pink-700 px-5 py-3 text-base font-bold text-white hover:bg-zinc-800 dark:hover:bg-pink-600 transition cursor-pointer"
        >
          Awesome! Keep Going
        </button>
      </div>
    </div>
  );
}
