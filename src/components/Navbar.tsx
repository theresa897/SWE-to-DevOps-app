import { Compass, Flame, Map, Moon, ShieldCheck, Sun, Swords, Terminal, Trophy } from 'lucide-react';
import type { AppView, PlayerProgress } from '../types/game';
import { getRankForXp } from '../utils/ranks';

interface NavbarProps {
  activeView: AppView;
  onChangeView: (view: AppView) => void;
  onToggleTheme: () => void;
  progress: PlayerProgress;
}

const NAV_ITEMS: readonly {
  id: AppView;
  label: string;
  shortLabel: string;
  icon: typeof Map;
}[] = [
  { id: 'roadmap', label: 'Roadmap', shortLabel: 'Roadmap', icon: Map },
  { id: 'tools', label: 'Tool Codex', shortLabel: 'Tools', icon: Compass },
  { id: 'arena', label: 'Ops Arena', shortLabel: 'Arena', icon: Swords },
  { id: 'profile', label: 'Readiness', shortLabel: 'Profile', icon: Trophy },
];

export function Navbar({ activeView, onChangeView, onToggleTheme, progress }: NavbarProps) {
  const rank = getRankForXp(progress.xp);
  const isDark = progress.theme === 'dark';

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-zinc-200 dark:border-zinc-800 bg-white/90 dark:bg-zinc-950/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          {/* Brand */}
          <button
            type="button"
            onClick={() => onChangeView('roadmap')}
            className="flex items-center gap-2.5 text-left group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-700 rounded-lg"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-950 dark:bg-pink-700 text-white shadow-md shadow-pink-700/15 ring-1 ring-pink-700/40">
              <Terminal className="h-5 w-5 text-pink-400 dark:text-white" aria-hidden="true" />
            </div>
            <div>
              <span className="block text-base font-extrabold tracking-tight text-zinc-950 dark:text-white leading-none">
                OpsQuest
              </span>
              <span className="mt-0.5 block text-[11px] font-bold text-pink-700 dark:text-pink-400 leading-none">
                SWE → DevOps RPG
              </span>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeView(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition cursor-pointer ${
                    isActive
                      ? 'bg-zinc-950 text-white ring-1 ring-pink-700/50 dark:bg-pink-700 dark:text-white dark:ring-pink-500/50'
                      : 'text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800/80 dark:hover:text-white'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${isActive ? 'text-pink-400 dark:text-white' : ''}`}
                    aria-hidden="true"
                  />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Player HUD + Theme Toggle */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            <div
              className="hidden lg:flex items-center gap-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 px-2.5 py-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-300"
              title="Client-side security hardened (CSP + validated storage)"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-pink-700 dark:text-pink-400" aria-hidden="true" />
              <span>Hardened</span>
            </div>

            <div
              className="flex items-center gap-1 rounded-xl border border-pink-700/25 dark:border-pink-600/40 bg-pink-50 dark:bg-pink-950/50 px-2.5 py-1.5 text-xs font-bold text-pink-800 dark:text-pink-300"
              title={`Current answer streak: ${progress.streak}`}
            >
              <Flame className="h-3.5 w-3.5 text-pink-700 dark:text-pink-400" aria-hidden="true" />
              <span>{progress.streak}x</span>
            </div>

            <button
              type="button"
              onClick={() => onChangeView('profile')}
              className="flex items-center gap-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-1.5 text-left hover:border-pink-700/50 transition cursor-pointer"
              title={`${rank.current.title} — ${progress.xp} XP`}
            >
              <div className="leading-tight">
                <span className="block text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                  Lv.{rank.current.level} {rank.current.title}
                </span>
                <span className="block text-xs font-extrabold text-zinc-950 dark:text-pink-300">
                  {progress.xp.toLocaleString()} XP
                </span>
              </div>
              <div className="hidden sm:block h-2 w-14 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-zinc-950 to-pink-700 dark:from-pink-600 dark:to-pink-400 transition-all duration-300"
                  style={{ width: `${rank.progressPercent}%` }}
                />
              </div>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              aria-pressed={isDark}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 text-zinc-950 dark:text-pink-300 hover:border-pink-700/50 hover:bg-pink-50 dark:hover:bg-zinc-800 transition cursor-pointer"
            >
              {isDark ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 inset-x-0 z-40 border-t border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md md:hidden"
      >
        <div className="grid grid-cols-4 gap-1 px-2 py-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeView(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-2 text-[11px] font-semibold transition cursor-pointer ${
                  isActive
                    ? 'bg-zinc-950 text-white dark:bg-pink-700 dark:text-white'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-200'
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${isActive ? 'text-pink-400 dark:text-white' : ''}`}
                  aria-hidden="true"
                />
                <span>{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
