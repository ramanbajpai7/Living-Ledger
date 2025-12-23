"use client"

import { useEffect, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Zap, Trophy, Sword, Calendar, Sparkles, Target, CheckCircle2 } from "lucide-react"
import StreakTracker from "./streak-tracker"
import { getQuestDifficultyColor, getQuestTypeIcon, type GeneratedQuest } from "@/lib/utils/quest-generator"

interface Quest {
  _id: string
  title: string
  description: string
  type: "daily" | "weekly" | "epic"
  status: "active" | "completed" | "failed"
  reward: { gold: number; experience: number }
  dueDate: string
  progress?: number
  difficulty?: string
}

interface QuestPanelProps {
  userId: string
}

// Mini-challenges that appear as opportunities
const miniChallenges = [
  { 
    id: 1, 
    title: "No-Zomato Weekend", 
    description: "Skip food delivery this weekend",
    savings: "₹500+", 
    duration: "2 days",
    icon: "🍕",
    difficulty: "medium"
  },
  { 
    id: 2, 
    title: "Under-₹2000 Party Night", 
    description: "Have fun without breaking the bank",
    savings: "₹1,000+", 
    duration: "Tonight",
    icon: "🎉",
    difficulty: "easy"
  },
  { 
    id: 3, 
    title: "Coffee at Home Week", 
    description: "Make coffee at home for 7 days",
    savings: "₹700+", 
    duration: "7 days",
    icon: "☕",
    difficulty: "medium"
  },
]

// Spontaneous opportunities (partner deals placeholder)
const spontaneousOpportunities = [
  { 
    title: "Switch Internet Provider", 
    savings: "₹600/month", 
    duration: "Limited: 3 days",
    type: "provider"
  },
  { 
    title: "Unlock Cashback Offer", 
    savings: "₹5,000", 
    duration: "Valid: 30 days",
    type: "cashback"
  },
]

export default function QuestPanel({ userId }: QuestPanelProps) {
  const [quests, setQuests] = useState<Quest[]>([])
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchQuests()
    fetchUser()
  }, [userId])

  const fetchQuests = async () => {
    try {
      const res = await fetch(`/api/quests?userId=${userId}&status=active`)
      if (res.ok) {
        setQuests(await res.json())
      }
    } catch (error) {
      console.error("Error fetching quests:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchUser = async () => {
    try {
      const res = await fetch(`/api/users?id=${userId}`)
      if (res.ok) {
        setUser(await res.json())
      }
    } catch (error) {
      console.error("Error fetching user:", error)
    }
  }

  const completeQuest = async (questId: string) => {
    try {
      const res = await fetch(`/api/quests?id=${questId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "completed" }),
      })
      if (res.ok) {
        fetchQuests()
        fetchUser() // Refresh user to update gold/XP
      }
    } catch (error) {
      console.error("Error completing quest:", error)
    }
  }

  const getDifficultyColor = (difficulty: string) => {
    const colors: Record<string, string> = {
      easy: "bg-green-500",
      medium: "bg-blue-500",
      hard: "bg-purple-500",
      legendary: "bg-amber-500",
    }
    return colors[difficulty] || "bg-gray-500"
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'daily': return <Calendar className="w-4 h-4" />
      case 'weekly': return <Target className="w-4 h-4" />
      case 'epic': return <Sword className="w-4 h-4" />
      default: return <Trophy className="w-4 h-4" />
    }
  }

  // Separate quests by type
  const dailyQuests = quests.filter(q => q.type === 'daily')
  const weeklyQuests = quests.filter(q => q.type === 'weekly')
  const epicQuests = quests.filter(q => q.type === 'epic')

  return (
    <div className="space-y-6">
      {/* Streak Tracker */}
      <StreakTracker 
        streakDays={user?.streakDays || 0} 
        lastActivityDate={user?.lastActivityDate}
      />

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quest Lists */}
        <div className="lg:col-span-2 space-y-6">
          {/* Daily Quests */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Calendar className="w-5 h-5 text-green-400" />
              <h2 className="text-xl font-bold text-white">Daily Quests</h2>
              <Badge className="bg-green-500/20 text-green-400">{dailyQuests.length} Active</Badge>
            </div>
            {dailyQuests.length > 0 ? (
              <div className="space-y-3">
                {dailyQuests.map((quest) => (
                  <Card key={quest._id} className="bg-slate-800 border-slate-700 hover:border-green-500/50 transition">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-bold text-white">{quest.title}</h3>
                            <Badge className={`${getDifficultyColor(quest.difficulty || 'easy')} text-xs`}>
                              {quest.difficulty || 'Easy'}
                            </Badge>
                          </div>
                          <p className="text-sm text-slate-400 mb-2">{quest.description}</p>
                          <div className="flex items-center gap-4">
                            <span className="text-xs text-amber-400">+{quest.reward.gold} Gold</span>
                            <span className="text-xs text-violet-400">+{quest.reward.experience} XP</span>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          onClick={() => completeQuest(quest._id)}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="bg-slate-800 border-slate-700">
                <CardContent className="py-6 text-center text-slate-400">
                  <Calendar className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p>No daily quests active. New quests refresh at midnight!</p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Weekly Challenges */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Target className="w-5 h-5 text-blue-400" />
              <h2 className="text-xl font-bold text-white">Weekly Challenges</h2>
              <Badge className="bg-blue-500/20 text-blue-400">{weeklyQuests.length} Active</Badge>
            </div>
            {weeklyQuests.length > 0 ? (
              <div className="space-y-3">
                {weeklyQuests.map((quest) => (
                  <Card key={quest._id} className="bg-slate-800 border-slate-700 hover:border-blue-500/50 transition">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-bold text-white">{quest.title}</h3>
                            <Badge className={`${getDifficultyColor(quest.difficulty || 'medium')} text-xs`}>
                              {quest.difficulty || 'Medium'}
                            </Badge>
                          </div>
                          <p className="text-sm text-slate-400">{quest.description}</p>
                        </div>
                        <Trophy className="w-5 h-5 text-amber-400" />
                      </div>
                      <Progress value={quest.progress || 50} className="mb-2" />
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <span className="text-xs text-amber-400">+{quest.reward.gold} Gold</span>
                          <span className="text-xs text-violet-400">+{quest.reward.experience} XP</span>
                        </div>
                        <Button
                          size="sm"
                          onClick={() => completeQuest(quest._id)}
                          className="bg-blue-600 hover:bg-blue-700"
                        >
                          Complete
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="bg-slate-800 border-slate-700">
                <CardContent className="py-6 text-center text-slate-400">
                  <Target className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p>No weekly challenges active. New challenges start on Monday!</p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Epic Campaigns */}
          {epicQuests.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Sword className="w-5 h-5 text-purple-400" />
                <h2 className="text-xl font-bold text-white">Epic Campaigns</h2>
              </div>
              {epicQuests.map((quest) => (
                <Card key={quest._id} className="bg-gradient-to-br from-purple-900/30 to-slate-800 border-purple-500/50">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-2xl">⚔️</span>
                      <h3 className="text-lg font-bold text-white">{quest.title}</h3>
                    </div>
                    <p className="text-slate-300 mb-4">{quest.description}</p>
                    <Progress value={quest.progress || 25} className="mb-3" />
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-400">{quest.progress || 25}% Complete</span>
                      <div className="flex items-center gap-3">
                        <span className="text-sm text-amber-400">+{quest.reward.gold} Gold</span>
                        <span className="text-sm text-violet-400">+{quest.reward.experience} XP</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Sidebar - Mini Challenges & Opportunities */}
        <div className="space-y-6">
          {/* Mini Challenges */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-amber-400" />
              <h2 className="text-lg font-bold text-white">Mini Challenges</h2>
            </div>
            <div className="space-y-3">
              {miniChallenges.map((challenge) => (
                <Card key={challenge.id} className="bg-gradient-to-br from-amber-900/30 to-slate-800 border-amber-700/50">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xl">{challenge.icon}</span>
                      <h3 className="text-white font-bold text-sm">{challenge.title}</h3>
                    </div>
                    <p className="text-xs text-slate-400 mb-2">{challenge.description}</p>
                    <div className="flex items-center justify-between">
                      <Badge className="bg-green-500/20 text-green-400 text-xs">
                        Save {challenge.savings}
                      </Badge>
                      <span className="text-xs text-slate-500">{challenge.duration}</span>
                    </div>
                    <Button size="sm" className="w-full mt-3 bg-amber-600 hover:bg-amber-700 text-sm">
                      Accept Challenge
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Spontaneous Opportunities */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Zap className="w-5 h-5 text-cyan-400" />
              <h2 className="text-lg font-bold text-white">Opportunities</h2>
            </div>
            <div className="space-y-3">
              {spontaneousOpportunities.map((opp, idx) => (
                <Card key={idx} className="bg-slate-800 border-cyan-700/30">
                  <CardContent className="p-4">
                    <Zap className="w-4 h-4 text-cyan-400 mb-2" />
                    <h3 className="text-white font-bold text-sm mb-1">{opp.title}</h3>
                    <p className="text-cyan-300 font-bold text-sm mb-1">{opp.savings}</p>
                    <p className="text-xs text-slate-400 mb-3">{opp.duration}</p>
                    <Button size="sm" className="w-full bg-cyan-600 hover:bg-cyan-700 text-sm">
                      Claim Now
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
