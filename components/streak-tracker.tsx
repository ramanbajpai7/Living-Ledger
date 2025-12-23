"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Flame, Trophy, Star, Calendar } from "lucide-react"

interface StreakTrackerProps {
  streakDays: number
  lastActivityDate?: Date
  weeklyProgress?: boolean[]
}

export default function StreakTracker({ streakDays, lastActivityDate, weeklyProgress }: StreakTrackerProps) {
  // Default weekly progress if not provided (7 days)
  const weekDays = weeklyProgress || Array(7).fill(false).map((_, i) => i < streakDays % 7)
  const dayLabels = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
  
  // Streak tier calculation
  const getStreakTier = (days: number): { name: string; color: string; icon: string } => {
    if (days >= 90) return { name: 'Legendary', color: 'text-amber-400', icon: '👑' }
    if (days >= 30) return { name: 'Epic', color: 'text-purple-400', icon: '💎' }
    if (days >= 14) return { name: 'Rare', color: 'text-blue-400', icon: '⚡' }
    if (days >= 7) return { name: 'Uncommon', color: 'text-green-400', icon: '🌟' }
    return { name: 'Common', color: 'text-slate-400', icon: '✨' }
  }
  
  const tier = getStreakTier(streakDays)
  const daysToNextTier = streakDays < 7 ? 7 - streakDays 
    : streakDays < 14 ? 14 - streakDays 
    : streakDays < 30 ? 30 - streakDays 
    : streakDays < 90 ? 90 - streakDays 
    : 0

  // Calculate weekly streak progress percentage
  const completedDaysThisWeek = weekDays.filter(Boolean).length
  const weeklyProgressPercent = (completedDaysThisWeek / 7) * 100

  return (
    <Card className="bg-gradient-to-br from-amber-900/30 to-slate-800 border-amber-700/50">
      <CardContent className="pt-6">
        {/* Streak Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Flame className="w-6 h-6 text-amber-400 animate-pulse" />
            <span className="text-2xl font-bold text-white">{streakDays}-Day Streak</span>
          </div>
          <div className={`flex items-center gap-1 ${tier.color}`}>
            <span className="text-lg">{tier.icon}</span>
            <span className="text-sm font-bold">{tier.name}</span>
          </div>
        </div>

        {/* Weekly Calendar View */}
        <div className="flex justify-between mb-4">
          {dayLabels.map((day, idx) => (
            <div key={idx} className="flex flex-col items-center">
              <span className="text-xs text-slate-400 mb-1">{day}</span>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                weekDays[idx] 
                  ? 'bg-amber-500 text-white' 
                  : 'bg-slate-700 text-slate-500'
              }`}>
                {weekDays[idx] ? (
                  <Star className="w-4 h-4" />
                ) : (
                  <span className="text-xs">{idx + 1}</span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Progress to Next Tier */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">Weekly Progress</span>
            <span className="text-amber-400">{completedDaysThisWeek}/7 days</span>
          </div>
          <Progress value={weeklyProgressPercent} className="h-2" />
        </div>

        {/* Next Tier Info */}
        {daysToNextTier > 0 && (
          <div className="mt-4 p-3 bg-slate-700/50 rounded-lg flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-violet-400" />
              <span className="text-sm text-slate-300">Next tier in</span>
            </div>
            <span className="text-sm font-bold text-violet-400">{daysToNextTier} days</span>
          </div>
        )}

        {/* Motivation Message */}
        <p className="text-xs text-slate-400 mt-3 text-center italic">
          {streakDays === 0 && "Start your streak today! Log any expense to begin."}
          {streakDays > 0 && streakDays < 7 && "Keep going! You're building a powerful habit."}
          {streakDays >= 7 && streakDays < 30 && "Amazing consistency! You're becoming a financial warrior."}
          {streakDays >= 30 && "Legendary discipline! Your financial mastery is unmatched."}
        </p>
      </CardContent>
    </Card>
  )
}
