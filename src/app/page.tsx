'use client';

import React, { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';

type StatsState = {
  clicks: number;
  hours: number;
  concepts: number;
  projects: number;
};

const STORAGE_KEY = 'learning-tracker-stats-v1';
const GOALS: StatsState = {
  clicks: 100,
  hours: 20,
  concepts: 15,
  projects: 5,
};

function usePersistentState<T>(key: string, initial: T) {
  const [state, setState] = useState<T>(() => {
    if (typeof window === 'undefined') return initial;
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : initial;
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(state));
    } catch {}
  }, [key, state]);

  return [state, setState] as const;
}

function AnimatedValue({ value }: { value: number }) {
  const [display, setDisplay] = useState(value);
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    if (display !== value) {
      setAnimate(true);
      setDisplay(value);
      const t = setTimeout(() => setAnimate(false), 220);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <span className={`inline-block font-mono text-3xl leading-none ${animate ? 'transform scale-105 text-blue-600' : ''}`}>
      {display}
    </span>
  );
}

type StatCardProps = {
  id: keyof StatsState;
  title: string;
  emoji: string;
  value: number;
  goal?: number;
  colorClass?: string;
  onIncrement: () => void;
  onDecrement: () => void;
  onReset: () => void;
};

function StatCard({
  title,
  emoji,
  value,
  goal,
  colorClass = 'bg-gradient-to-br from-blue-500 to-indigo-600',
  onIncrement,
  onDecrement,
  onReset,
}: StatCardProps) {
  const percent = goal ? Math.min(100, Math.round((value / goal) * 100)) : 0;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm hover:shadow-md transition">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className={`h-12 w-12 rounded-lg flex items-center justify-center text-xl text-white shadow ${colorClass}`}>
            {emoji}
          </div>

          <div>
            <div className="text-xs text-gray-400">{title}</div>
            <div className="flex items-baseline gap-3">
              <AnimatedValue value={value} />
              {goal && <span className="text-sm text-gray-400">/{goal}</span>}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            aria-label={`decrease ${title}`}
            onClick={onDecrement}
            disabled={value <= 0}
            className="p-2 rounded-md bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            −
          </button>

          <button
            aria-label={`increase ${title}`}
            onClick={onIncrement}
            className="p-2 rounded-md bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm hover:from-blue-700 hover:to-indigo-700"
          >
            +
          </button>
        </div>
      </div>

      {goal && (
        <div className="mt-4">
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-2 bg-gradient-to-r from-blue-500 to-indigo-600 transition-all"
              style={{ width: `${percent}%` }}
            />
          </div>

          <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
            <span>{percent}%</span>
            <button onClick={onReset} className="text-xs text-red-500 hover:underline">
              Reset
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Home() {
  const { data: session } = useSession();
  const [stats, setStats] = usePersistentState<StatsState>(STORAGE_KEY, {
    clicks: 0,
    hours: 0,
    concepts: 0,
    projects: 0,
  });

  // clock
  const [currentTime, setCurrentTime] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const format = (n: number) => String(n).padStart(2, '0');
  const hours = format(currentTime.getHours());
  const minutes = format(currentTime.getMinutes());
  const seconds = format(currentTime.getSeconds());

  // increment / decrement / reset
  const inc = (k: keyof StatsState) => setStats((p) => ({ ...p, [k]: (p[k] as number) + 1 }));
  const dec = (k: keyof StatsState) => setStats((p) => ({ ...p, [k]: Math.max(0, (p[k] as number) - 1) }));
  const reset = (k: keyof StatsState) => {
    if (confirm(`Reset ${k} to 0?`)) setStats((p) => ({ ...p, [k]: 0 }));
  };
  const resetAll = () => {
    if (confirm('Reset all stats?')) {
      setStats({ clicks: 0, hours: 0, concepts: 0, projects: 0 });
    }
  };

  // derived
  const total = stats.clicks + stats.hours + stats.concepts + stats.projects;
  const achieved = (Object.keys(GOALS) as (keyof StatsState)[]).filter((k) => stats[k] >= GOALS[k]).length;

  const share = async () => {
    const text = `Learning Tracker Progress\n• Clicks: ${stats.clicks}\n• Hours: ${stats.hours}\n• Concepts: ${stats.concepts}\n• Projects: ${stats.projects}`;
    try {
      await navigator.clipboard.writeText(text);
      alert('Progress copied to clipboard');
    } catch {
      prompt('Copy your progress:', text);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white py-12">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <header className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-8">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-full bg-white dark:bg-gray-200 flex items-center justify-center shadow">
              {session?.user?.image ? (
                // if you prefer Next/Image you can swap this
                // eslint-disable-next-line @next/next/no-img-element
                <img src={session.user.image!} alt={session.user.name || 'avatar'} className="h-14 w-14 rounded-full object-cover" />
              ) : (
                <div className="text-xl">📚</div>
              )}
            </div>

            <div>
              <h1 className="text-2xl font-semibold">{session?.user?.name || 'Welcome'}</h1>
              <p className="text-sm text-gray-500">Track your coding journey</p>
              <p className="text-xs text-gray-400 mt-1">Started: 23rd October</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-white dark:bg-gray-600 rounded-lg p-3 shadow text-right">
              <div className="text-xs text-gray-400">Local time</div>
                {hours}:{minutes}:{seconds}
            </div>
          </div>
        </header>

        {/* Main */}
        <main>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <StatCard
                id="clicks"
                title="Clicks"
                emoji="🖱️"
                value={stats.clicks}
                goal={GOALS.clicks}
                colorClass="bg-gradient-to-br from-indigo-200 to-violet-600"
                onIncrement={() => inc('clicks')}
                onDecrement={() => dec('clicks')}
                onReset={() => reset('clicks')}
              />

              <StatCard
                id="hours"
                title="Hours Studied"
                emoji="⏱️"
                value={stats.hours}
                goal={GOALS.hours}
                colorClass="bg-gradient-to-br from-green-400 to-green-600"
                onIncrement={() => inc('hours')}
                onDecrement={() => dec('hours')}
                onReset={() => reset('hours')}
              />

              <StatCard
                id="concepts"
                title="Concepts Learned"
                emoji="💡"
                value={stats.concepts}
                goal={GOALS.concepts}
                colorClass="bg-gradient-to-br from-yellow-400 to-orange-400"
                onIncrement={() => inc('concepts')}
                onDecrement={() => dec('concepts')}
                onReset={() => reset('concepts')}
              />

              <StatCard
                id="projects"
                title="Projects Built"
                emoji="🧩"
                value={stats.projects}
                goal={GOALS.projects}
                colorClass="bg-gradient-to-br from-pink-500 to-rose-500"
                onIncrement={() => inc('projects')}
                onDecrement={() => dec('projects')}
                onReset={() => reset('projects')}
              />
            </div>

            {/* Summary / actions */}
            <div className="lg:col-span-1">
              <div className="bg-white dark:bg-gray-200 rounded-2xl p-6 shadow">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-gray-400">Total contributions</div>
                    <div className="text-3xl font-bold">{total}</div>
                    <div className="text-sm text-gray-500 mt-1">{achieved} / {Object.keys(GOALS).length} goals achieved</div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <button onClick={share} className="px-3 py-2 rounded-md bg-blue-600 text-white">
                      Share
                    </button>
                    <button onClick={resetAll} className="px-3 py-2 rounded-md bg-red-50 text-red-600">
                      Reset all
                    </button>
                  </div>
                </div>

                <div className="mt-6 space-y-3">
                  {(Object.keys(GOALS) as (keyof StatsState)[]).map((k) => {
                    const reached = stats[k] >= GOALS[k];
                    return (
                      <div key={k} className="flex items-center justify-between text-sm text-gray-600">
                        <div className="flex items-center gap-2">
                          <span className={`h-6 w-6 rounded-full flex items-center justify-center text-xs ${reached ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'}`}>
                            {reached ? '✓' : '•'}
                          </span>
                          <span className="capitalize">{k.replace(/([A-Z])/g, ' $1')}</span>
                        </div>
                        <div className="text-xs text-gray-500">
                          {stats[k]} / {GOALS[k]}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-6 text-xs text-gray-400">
                  Tip: use the + / − buttons on each card to quickly update your progress. Stats persist in your browser.
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}