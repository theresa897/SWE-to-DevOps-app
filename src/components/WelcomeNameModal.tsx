import { useState } from 'react';
import { ArrowRight, Sparkles, Terminal, UserCheck } from 'lucide-react';
import { sanitizeCallsign } from '../utils/sanitize';

interface WelcomeNameModalProps {
  initialName: string;
  onSaveName: (name: string) => void;
  onDismiss: () => void;
}

export function WelcomeNameModal({ initialName, onSaveName, onDismiss }: WelcomeNameModalProps) {
  const [nameInput, setNameInput] = useState(
    initialName === 'SWE Explorer' ? '' : initialName,
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = sanitizeCallsign(nameInput);
    onSaveName(cleaned);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/70 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-name-title"
    >
      <div className="w-full max-w-md rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-7 shadow-2xl animate-badge-pop">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-zinc-950 dark:bg-pink-700 text-white">
            <Terminal className="h-6 w-6 text-pink-400 dark:text-white" aria-hidden="true" />
          </div>
          <div>
            <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-pink-700 dark:text-pink-400">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Welcome to OpsQuest
            </span>
            <h2
              id="welcome-name-title"
              className="text-xl font-extrabold text-zinc-950 dark:text-white"
            >
              What should we call you?
            </h2>
          </div>
        </div>

        <p className="mt-3 text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
          Enter your name so we can track your DevOps rank, personalize your roadmap, and put your
          name on every level badge you earn.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="player-name-input"
              className="block text-sm font-bold text-zinc-900 dark:text-zinc-200 mb-1.5"
            >
              Your Name or Callsign
            </label>
            <div className="relative">
              <UserCheck
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500"
                aria-hidden="true"
              />
              <input
                id="player-name-input"
                type="text"
                autoFocus
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                maxLength={24}
                placeholder="e.g. Alex, Priya, Sam..."
                className="w-full rounded-xl border-2 border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 py-3 pl-10 pr-4 text-base font-medium text-zinc-950 dark:text-white placeholder:text-zinc-400 focus:border-pink-700 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="submit"
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-950 dark:bg-pink-700 px-5 py-3 text-base font-bold text-white hover:bg-zinc-800 dark:hover:bg-pink-600 transition cursor-pointer"
            >
              Start My DevOps Journey
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onDismiss}
              className="rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-4 py-3 text-sm font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-700 transition cursor-pointer"
            >
              Skip
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
