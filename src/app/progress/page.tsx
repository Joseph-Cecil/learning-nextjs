'use client';

import React, { useState, useEffect } from 'react';

export type ProgressItem = {
  id: string;
  title: string;
  emoji: string;
  value: number;
  goal: number;
  colorClass?: string;
};

const STORAGE_KEY = 'learning-tracker-progress-v1';

function AnimatedValue({ value }: { value: number }) {
  const [display, setDisplay] = useState(value);
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    if (display !== value) {
      setAnimate(true);
      setDisplay(value);
      const timer = setTimeout(() => setAnimate(false), 220);
      return () => clearTimeout(timer);
    }
  }, [value, display]);

  return (
    <span className={`inline-block font-mono text-2xl font-bold transition-all duration-200 ${
      animate ? 'scale-110 text-blue-600' : 'scale-100'
    }`}>
      {display}
    </span>
  );
}

function ProgressCard({
  item,
  onIncrement,
  onDecrement,
  onReset,
}: {
  item: ProgressItem;
  onIncrement: () => void;
  onDecrement: () => void;
  onReset?: () => void;
}) {
  const percent = Math.min(100, Math.round((item.value / item.goal) * 100));
  const isComplete = item.value >= item.goal;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-md hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`h-12 w-12 rounded-lg flex items-center justify-center text-xl text-white shadow-lg ${
            item.colorClass || 'bg-gradient-to-br from-blue-500 to-indigo-600'
          }`}>
            {item.emoji}
          </div>
          
          <div>
            <div className="text-xs text-gray-500 uppercase tracking-wide">{item.title}</div>
            <div className="flex items-baseline gap-2">
              <AnimatedValue value={item.value} />
              <span className="text-sm text-gray-400">/ {item.goal}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={onDecrement}
            disabled={item.value <= 0}
            className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            aria-label={`Decrease ${item.title}`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
            </svg>
          </button>
          
          <button
            onClick={onIncrement}
            className="p-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 transition-all shadow-md"
            aria-label={`Increase ${item.title}`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </button>
        </div>
      </div>

      <div className="space-y-2">
        <div className="relative h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          <div
            className={`absolute h-full transition-all duration-500 ease-out ${
              isComplete 
                ? 'bg-gradient-to-r from-green-500 to-green-600' 
                : 'bg-gradient-to-r from-blue-500 to-indigo-600'
            }`}
            style={{ width: `${percent}%` }}
          />
        </div>
        
        <div className="flex items-center justify-between text-xs">
          <span className={`font-medium ${isComplete ? 'text-green-600' : 'text-gray-500'}`}>
            {isComplete ? '🎉 Goal Reached!' : `${percent}% Complete`}
          </span>
          {onReset && (
            <button
              onClick={onReset}
              className="text-red-500 hover:text-red-700 hover:underline"
            >
              Reset
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProgressPage() {
  const [items, setItems] = useState<ProgressItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Load progress from localStorage
    const loadProgress = () => {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          setItems(JSON.parse(stored));
        } else {
          // Default progress items
          setItems([
            { 
              id: 'clicks', 
              title: 'Daily Clicks', 
              emoji: '🖱️', 
              value: 0, 
              goal: 100,
              colorClass: 'bg-gradient-to-br from-purple-500 to-pink-500'
            },
            { 
              id: 'hours', 
              title: 'Study Hours', 
              emoji: '⏱️', 
              value: 0, 
              goal: 20,
              colorClass: 'bg-gradient-to-br from-green-500 to-emerald-500'
            },
            { 
              id: 'concepts', 
              title: 'Concepts Learned', 
              emoji: '💡', 
              value: 0, 
              goal: 15,
              colorClass: 'bg-gradient-to-br from-yellow-500 to-orange-500'
            },
            { 
              id: 'projects', 
              title: 'Projects Built', 
              emoji: '🧩', 
              value: 0, 
              goal: 5,
              colorClass: 'bg-gradient-to-br from-blue-500 to-cyan-500'
            },
          ]);
        }
      } catch (error) {
        console.error('Error loading progress:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadProgress();
  }, []);

  useEffect(() => {
    // Save progress to localStorage whenever it changes
    if (!isLoading && items.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    }
  }, [items, isLoading]);

  const handleIncrement = (id: string) => {
    setItems(prev => prev.map(item => 
      item.id === id ? { ...item, value: item.value + 1 } : item
    ));
  };

  const handleDecrement = (id: string) => {
    setItems(prev => prev.map(item => 
      item.id === id ? { ...item, value: Math.max(0, item.value - 1) } : item
    ));
  };

  const handleReset = (id: string) => {
    if (confirm(`Reset ${id} to 0?`)) {
      setItems(prev => prev.map(item => 
        item.id === id ? { ...item, value: 0 } : item
      ));
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">Loading progress...</div>
      </div>
    );
  }

  const totalProgress = items.reduce((acc, item) => acc + item.value, 0);
  const totalGoal = items.reduce((acc, item) => acc + item.goal, 0);
  const overallPercent = totalGoal > 0 ? Math.round((totalProgress / totalGoal) * 100) : 0;

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white py-12">
      <div className="max-w-6xl mx-auto px-4 space-y-6">
        {/* Overall Progress Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl p-6 shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold mb-1">Your Progress</h1>
              <p className="text-blue-100">Keep going! You're doing great 💪</p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold">{totalProgress}</div>
              <div className="text-sm text-blue-100">Total Points</div>
            </div>
          </div>
          
          <div className="mt-4">
            <div className="h-3 bg-white/20 rounded-full overflow-hidden">
              <div
                className="h-full bg-white transition-all duration-500"
                style={{ width: `${overallPercent}%` }}
              />
            </div>
            <div className="mt-2 text-sm text-blue-100">
              Overall: {overallPercent}% of goals completed
            </div>
          </div>
        </div>

        {/* Progress Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item) => (
            <ProgressCard
              key={item.id}
              item={item}
              onIncrement={() => handleIncrement(item.id)}
              onDecrement={() => handleDecrement(item.id)}
              onReset={() => handleReset(item.id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}