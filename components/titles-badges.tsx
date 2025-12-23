"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Crown, Star, Lock } from "lucide-react"
import { TITLES, LEVEL_MILESTONES, getXPForNextLevel, getUnlockedTitles } from "@/lib/utils/progression-engine"

interface TitlesBadgesProps {
  level: number
  experience: number
  currentTitle?: string
  earnedTitles?: string[]
  onTitleSelect?: (titleId: string) => void
}

export default function TitlesBadges({ 
  level, 
  experience, 
  currentTitle = 'newcomer',
  earnedTitles = [],
  onTitleSelect 
}: TitlesBadgesProps) {
  const xpProgress = getXPForNextLevel(experience)
  const unlockedTitles = getUnlockedTitles(level)
  const nextMilestone = LEVEL_MILESTONES.find(m => m.level > level)

  return (
    <div className="space-y-6">
      {/* Level Progress Card */}
      <Card className="bg-gradient-to-br from-violet-900 to-slate-800 border-violet-500">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center">
                <span className="text-2xl font-bold text-white">{level}</span>
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Level {level}</h2>
                <p className="text-slate-300">
                  {LEVEL_MILESTONES.find(m => m.level === level)?.title || 'Adventurer'}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-amber-400">{experience.toLocaleString()} XP</p>
              <p className="text-sm text-slate-400">Total Experience</p>
            </div>
          </div>

          {/* Progress to Next Level */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Progress to Level {level + 1}</span>
              <span className="text-violet-300">{xpProgress.current.toLocaleString()} / {xpProgress.required.toLocaleString()} XP</span>
            </div>
            <Progress value={xpProgress.percent} className="h-3" />
          </div>

          {/* Next Milestone Preview */}
          {nextMilestone && (
            <div className="mt-4 p-3 bg-black/30 rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <Star className="w-4 h-4 text-amber-400" />
                <span className="text-sm font-bold text-amber-300">Next Milestone: Level {nextMilestone.level}</span>
              </div>
              <p className="text-xs text-slate-400">{nextMilestone.description}</p>
              <div className="flex gap-2 mt-2">
                <Badge className="bg-amber-500/20 text-amber-300 text-xs">
                  +{nextMilestone.rewards.gold} Gold
                </Badge>
                {nextMilestone.rewards.skillPoints && (
                  <Badge className="bg-violet-500/20 text-violet-300 text-xs">
                    +{nextMilestone.rewards.skillPoints} Skill Points
                  </Badge>
                )}
                {nextMilestone.rewards.title && (
                  <Badge className="bg-emerald-500/20 text-emerald-300 text-xs">
                    "{nextMilestone.rewards.title}" Title
                  </Badge>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Titles Collection */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Crown className="w-5 h-5 text-amber-400" />
          <h3 className="text-xl font-bold text-white">Titles & Prestige</h3>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {TITLES.map((title) => {
            const isUnlocked = title.unlockLevel <= level
            const isActive = currentTitle === title.id
            const isEarned = earnedTitles.includes(title.id)

            return (
              <Card 
                key={title.id}
                className={`cursor-pointer transition-all ${
                  isUnlocked 
                    ? isActive 
                      ? 'bg-gradient-to-br from-amber-600 to-amber-800 border-amber-400 border-2 scale-105'
                      : 'bg-slate-800 border-slate-700 hover:border-amber-500'
                    : 'bg-slate-900 border-slate-800 opacity-50'
                }`}
                onClick={() => isUnlocked && onTitleSelect?.(title.id)}
              >
                <CardContent className="p-4 text-center">
                  {isUnlocked ? (
                    <>
                      <span className="text-3xl mb-2 block">{title.icon}</span>
                      <h4 className="font-bold text-white text-sm">{title.name}</h4>
                      <p className="text-xs text-slate-400 mt-1">{title.description}</p>
                      {isActive && (
                        <Badge className="mt-2 bg-white text-amber-800 text-xs">
                          Active
                        </Badge>
                      )}
                    </>
                  ) : (
                    <>
                      <Lock className="w-8 h-8 mx-auto mb-2 text-slate-600" />
                      <h4 className="font-bold text-slate-600 text-sm">{title.name}</h4>
                      <p className="text-xs text-slate-600 mt-1">Level {title.unlockLevel}</p>
                    </>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>

      {/* Milestone Progress */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Star className="w-5 h-5 text-violet-400" />
          <h3 className="text-xl font-bold text-white">Milestone Journey</h3>
        </div>

        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="pt-6">
            <div className="relative">
              {/* Progress Line */}
              <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-slate-700" />
              
              <div className="space-y-4">
                {LEVEL_MILESTONES.slice(0, 6).map((milestone, idx) => {
                  const isAchieved = level >= milestone.level
                  const isCurrent = level >= milestone.level && 
                    (idx === LEVEL_MILESTONES.length - 1 || level < LEVEL_MILESTONES[idx + 1]?.level)

                  return (
                    <div key={milestone.level} className="relative pl-10">
                      {/* Dot */}
                      <div className={`absolute left-2 w-5 h-5 rounded-full border-2 ${
                        isAchieved
                          ? 'bg-violet-500 border-violet-400'
                          : 'bg-slate-800 border-slate-600'
                      } ${isCurrent ? 'ring-2 ring-violet-400 ring-offset-2 ring-offset-slate-800' : ''}`}>
                        {isAchieved && <Star className="w-3 h-3 text-white m-auto mt-0.5" />}
                      </div>

                      <div className={`${isAchieved ? 'opacity-100' : 'opacity-50'}`}>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-white">Level {milestone.level}</span>
                          <span className="text-sm text-violet-400">{milestone.title}</span>
                        </div>
                        <p className="text-xs text-slate-400">{milestone.description}</p>
                        <p className="text-xs text-amber-400 mt-1">{milestone.xpRequired.toLocaleString()} XP</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
