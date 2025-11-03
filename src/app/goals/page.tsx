'use client';

import React, { useState, useEffect } from 'react';

export type Goal = {
  id: string;
  title: string;
  emoji: string;
  target: number;
  current: number;
  colorClass?: string;
};

const STORAGE_KEY = 'learning-tracker-goals-v1';

export default function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Load goals from localStorage
    const loadGoals = () => {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          setGoals(JSON.parse(stored));
        } else {
          // Default goals
          setGoals([
            { id: 'clicks', title: 'Daily Clicks', emoji: '🖱️', target: 100, current: 0 },
            { id: 'hours', title: 'Study Hours', emoji: '⏱️', target: 20, current: 0 },
            { id: 'concepts', title: 'Concepts', emoji: '💡', target: 15, current: 0 },
            { id: 'projects', title: 'Projects', emoji: '🧩', target: 5, current: 0 },
          ]);
        }
      } catch (error) {
        console.error('Error loading goals:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadGoals();
  }, []);

  useEffect(() => {
    // Save goals to localStorage whenever they change
    if (!isLoading && goals.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(goals));
    }
  }, [goals, isLoading]);

  const updateGoalTarget = (id: string, newTarget: number) => {
    setGoals(prev => prev.map(goal => 
      goal.id === id ? { ...goal, target: newTarget } : goal
    ));
  };

  const updateGoalProgress = (id: string, newCurrent: number) => {
    setGoals(prev => prev.map(goal => 
      goal.id === id ? { ...goal, current: newCurrent } : goal
    ));
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">Loading goals...</div>
      </div>
    );
  }

  const totalGoals = goals.length;
  const achievedGoals = goals.filter(g => g.current >= g.target).length;
  const overallProgress = totalGoals > 0 
    ? Math.round(goals.reduce((acc, g) => acc + Math.min(100, (g.current / g.target) * 100), 0) / totalGoals)
    : 0;

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white py-12">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
          <div className="mb-6">
            <h1 className="text-2xl font-bold mb-2">Goals Overview</h1>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-3xl font-bold">{achievedGoals}/{totalGoals}</div>
                <div className="text-sm text-gray-500">Goals Achieved</div>
              </div>
              <div className="h-16 w-16 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-xl">
                {overallProgress}%
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {goals.map((goal) => {
              const progress = Math.min(100, Math.round((goal.current / goal.target) * 100));
              const isAchieved = goal.current >= goal.target;
              
              return (
                <div key={goal.id} className="border-l-4 border-gray-200 pl-4 py-2">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{goal.emoji}</span>
                      <div>
                        <div className="font-medium">{goal.title}</div>
                        <div className="text-sm text-gray-500">
                          {goal.current} / {goal.target}
                        </div>
                      </div>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                      isAchieved 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-gray-100 text-gray-700'
                    }`}>
                      {isAchieved ? '✓ Complete' : `${progress}%`}
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        const newTarget = prompt(`New target for ${goal.title}:`, goal.target.toString());
                        if (newTarget && !isNaN(Number(newTarget)) && Number(newTarget) > 0) {
                          updateGoalTarget(goal.id, Number(newTarget));
                        }
                      }}
                      className="text-xs text-blue-600 hover:underline"
                    >
                      Edit Target
                    </button>
                    <button
                      onClick={() => {
                        const newCurrent = prompt(`Update progress for ${goal.title}:`, goal.current.toString());
                        if (newCurrent && !isNaN(Number(newCurrent)) && Number(newCurrent) >= 0) {
                          updateGoalProgress(goal.id, Number(newCurrent));
                        }
                      }}
                      className="text-xs text-green-600 hover:underline"
                    >
                      Update Progress
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div className="text-sm text-gray-600 dark:text-gray-300">
              <div className="font-medium mb-2">Weekly Targets</div>
              <div className="text-xs space-y-1">
                <div>• Complete at least 80% of each goal</div>
                <div>• Focus on consistency over speed</div>
                <div>• Review and adjust targets weekly</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}