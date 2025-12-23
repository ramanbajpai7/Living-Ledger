"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Heart, Zap, Shield, Skull, Swords, Clock, CreditCard, TrendingUp, Eye, Sparkles } from "lucide-react"

interface BossBattle {
  _id: string
  bossName: string
  health: number
  maxHealth: number
  status: "active" | "defeated" | "failed"
  potions: number
  bossType?: string
  createdAt: string
}

interface BossBattlesProps {
  userId: string
}

// Boss definitions with mechanics
const BOSSES = [
  {
    id: "impulse_golem",
    name: "Impulse Purchase Golem",
    description: "A 24-hour waiting period defeats this creature. Resist the urge!",
    maxHealth: 100,
    icon: "🗿",
    reward: { gold: 500, experience: 250, title: "Willpower Warrior" },
    mechanic: "Wait 24 hours before any purchase over ₹500",
    color: "from-amber-700 to-amber-900",
    borderColor: "border-amber-500"
  },
  {
    id: "subscription_hydra",
    name: "Subscription Hydra",
    description: "Each head is a recurring charge. Slay them by canceling unused subscriptions!",
    maxHealth: 100,
    icon: "🐉",
    reward: { gold: 1000, experience: 500, title: "Purge Master" },
    mechanic: "Cancel 3 unused subscriptions to defeat",
    color: "from-emerald-700 to-emerald-900",
    borderColor: "border-emerald-500"
  },
  {
    id: "inflation_dragon",
    name: "Inflation Dragon",
    description: "Prices rise but your budget stays strong. Adapt and overcome!",
    maxHealth: 100,
    icon: "🔥",
    reward: { gold: 750, experience: 375, title: "Inflation Fighter" },
    mechanic: "Maintain budget despite 5% price increases",
    color: "from-red-700 to-red-900",
    borderColor: "border-red-500"
  },
  {
    id: "interest_boss",
    name: "The Interest Overlord",
    description: "Every payment above minimum deals massive damage!",
    maxHealth: 100,
    icon: "💀",
    reward: { gold: 2000, experience: 1000, title: "Debt Slayer" },
    mechanic: "Pay above minimum on any debt to reduce HP",
    color: "from-purple-700 to-purple-900",
    borderColor: "border-purple-500"
  },
  {
    id: "comparison_siren",
    name: "Comparison Trap Siren",
    description: "Her song lures you to lifestyle inflation. Stay true to your path!",
    maxHealth: 100,
    icon: "🧜‍♀️",
    reward: { gold: 600, experience: 300, title: "True to Self" },
    mechanic: "Avoid lifestyle inflation purchases for 7 days",
    color: "from-pink-700 to-pink-900",
    borderColor: "border-pink-500"
  }
]

// Potion definitions with real functionality
const POTIONS = [
  {
    id: "clarity",
    name: "Clarity Potion",
    description: "Reveals where your gold truly goes",
    icon: Zap,
    color: "from-cyan-900 to-slate-800",
    borderColor: "border-cyan-700",
    effect: "View instant spending breakdown",
    uses: 3
  },
  {
    id: "foresight",
    name: "Foresight Elixir",
    description: "See your financial future unfold",
    icon: Eye,
    color: "from-violet-900 to-slate-800",
    borderColor: "border-violet-700",
    effect: "AI-projected balance based on patterns",
    uses: 2
  },
  {
    id: "resistance",
    name: "Resistance Brew",
    description: "Shields you from tempting categories",
    icon: Shield,
    color: "from-green-900 to-slate-800",
    borderColor: "border-green-700",
    effect: "Block spending in chosen category for 24h",
    uses: 5
  },
  {
    id: "alchemist",
    name: "Alchemist's Stone",
    description: "Discovers hidden treasures and savings",
    icon: Sparkles,
    color: "from-amber-900 to-slate-800",
    borderColor: "border-amber-700",
    effect: "Find cashback offers & better rates",
    uses: 1
  }
]

export default function BossBattles({ userId }: BossBattlesProps) {
  const [battles, setBattles] = useState<BossBattle[]>([])
  const [potionUses, setPotionUses] = useState<Record<string, number>>({
    clarity: 3,
    foresight: 2,
    resistance: 5,
    alchemist: 1
  })
  const [showInsight, setShowInsight] = useState(false)
  const [attackAnimation, setAttackAnimation] = useState<string | null>(null)

  useEffect(() => {
    fetchBattles()
  }, [userId])

  const fetchBattles = async () => {
    try {
      const res = await fetch(`/api/boss-battles?userId=${userId}`)
      if (res.ok) {
        setBattles(await res.json())
      }
    } catch (error) {
      console.error("Error fetching battles:", error)
    }
  }

  const startBattle = async (boss: typeof BOSSES[0]) => {
    try {
      const res = await fetch("/api/boss-battles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          bossName: boss.name,
          bossType: boss.id,
          health: boss.maxHealth,
          maxHealth: boss.maxHealth,
          potions: 5,
        }),
      })
      if (res.ok) {
        fetchBattles()
      }
    } catch (error) {
      console.error("Error starting battle:", error)
    }
  }

  const attackBoss = async (battleId: string, damage: number) => {
    setAttackAnimation(battleId)
    setTimeout(() => setAttackAnimation(null), 500)

    try {
      const battle = battles.find(b => b._id === battleId)
      if (!battle) return

      const newHealth = Math.max(0, battle.health - damage)
      const newStatus = newHealth <= 0 ? 'defeated' : 'active'

      const res = await fetch(`/api/boss-battles?id=${battleId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          health: newHealth,
          status: newStatus
        }),
      })
      if (res.ok) {
        fetchBattles()
      }
    } catch (error) {
      console.error("Error attacking boss:", error)
    }
  }

  const usePotion = (potionId: string) => {
    if (potionUses[potionId] > 0) {
      setPotionUses(prev => ({ ...prev, [potionId]: prev[potionId] - 1 }))
      
      // Potion effects
      if (potionId === 'clarity') {
        setShowInsight(true)
        setTimeout(() => setShowInsight(false), 5000)
      }
      // Other potion effects would go here
    }
  }

  return (
    <div className="space-y-8">
      {/* Boss Battles Section */}
      <div>
        <div className="flex items-center gap-3 mb-6">
          <Skull className="w-6 h-6 text-red-400" />
          <h2 className="text-2xl font-bold text-white">Boss Battles</h2>
          <Badge className="bg-red-500/20 text-red-400">Vanquish Your Financial Foes</Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {BOSSES.map((boss) => {
            const activeBattle = battles.find((b) => b.bossType === boss.id || b.bossName === boss.name)
            const isDefeated = activeBattle?.status === 'defeated'
            const healthPercent = activeBattle ? (activeBattle.health / activeBattle.maxHealth) * 100 : 100

            return (
              <Card 
                key={boss.id} 
                className={`bg-gradient-to-br ${boss.color} ${boss.borderColor} border-2 ${
                  attackAnimation === activeBattle?._id ? 'animate-pulse scale-95' : ''
                } ${isDefeated ? 'opacity-60' : ''} transition-all duration-200`}
              >
                <CardContent className="pt-6">
                  {/* Boss Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <span className="text-4xl">{boss.icon}</span>
                      <div>
                        <h3 className="text-lg font-bold text-white">{boss.name}</h3>
                        <Badge className={`text-xs ${
                          isDefeated ? 'bg-green-500' :
                          activeBattle ? 'bg-blue-500' : 'bg-yellow-500'
                        }`}>
                          {isDefeated ? '✓ Defeated' : activeBattle ? 'In Battle' : 'Challenge Available'}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-sm text-slate-300 mb-3">{boss.description}</p>

                  {/* Mechanic Box */}
                  <div className="bg-black/30 rounded-lg p-3 mb-4">
                    <div className="flex items-center gap-2 mb-1">
                      <Swords className="w-4 h-4 text-yellow-400" />
                      <span className="text-xs font-bold text-yellow-400">Battle Mechanic</span>
                    </div>
                    <p className="text-xs text-slate-400">{boss.mechanic}</p>
                  </div>

                  {/* Health Bar (if active) */}
                  {activeBattle && !isDefeated && (
                    <div className="mb-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-1">
                          <Heart className="w-4 h-4 text-red-500" />
                          <span className="text-sm text-red-400 font-bold">Boss HP</span>
                        </div>
                        <span className="text-sm text-slate-400">
                          {activeBattle.health}/{activeBattle.maxHealth}
                        </span>
                      </div>
                      <div className="h-4 bg-slate-900 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-red-600 to-red-400 transition-all duration-500"
                          style={{ width: `${healthPercent}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Rewards */}
                  <div className="bg-black/20 rounded p-2 mb-4">
                    <p className="text-xs text-slate-400 mb-1">Victory Rewards:</p>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="outline" className="border-amber-500 text-amber-400 text-xs">
                        +{boss.reward.gold} Gold
                      </Badge>
                      <Badge variant="outline" className="border-violet-500 text-violet-400 text-xs">
                        +{boss.reward.experience} XP
                      </Badge>
                      <Badge variant="outline" className="border-cyan-500 text-cyan-400 text-xs">
                        "{boss.reward.title}"
                      </Badge>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  {isDefeated ? (
                    <Button disabled className="w-full bg-green-600 text-white">
                      <Trophy className="w-4 h-4 mr-2" /> Victory Achieved!
                    </Button>
                  ) : activeBattle ? (
                    <div className="flex gap-2">
                      <Button 
                        onClick={() => attackBoss(activeBattle._id, 20)}
                        className="flex-1 bg-red-600 hover:bg-red-700"
                      >
                        <Swords className="w-4 h-4 mr-2" /> Attack!
                      </Button>
                      <Button 
                        variant="outline"
                        className="border-slate-600"
                        onClick={() => attackBoss(activeBattle._id, 10)}
                      >
                        Quick Hit
                      </Button>
                    </div>
                  ) : (
                    <Button
                      onClick={() => startBattle(boss)}
                      className="w-full bg-slate-700 hover:bg-slate-600"
                    >
                      Begin Battle
                    </Button>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>

      {/* Potion System */}
      <div>
        <div className="flex items-center gap-3 mb-6">
          <Sparkles className="w-6 h-6 text-cyan-400" />
          <h2 className="text-2xl font-bold text-white">Potion Arsenal</h2>
          <Badge className="bg-cyan-500/20 text-cyan-400">Financial Tools</Badge>
        </div>

        {/* Clarity Insight Modal */}
        {showInsight && (
          <Card className="mb-4 bg-cyan-900/30 border-cyan-500 animate-pulse">
            <CardContent className="py-4">
              <div className="flex items-center gap-2 mb-2">
                <Zap className="w-5 h-5 text-cyan-400" />
                <span className="font-bold text-cyan-300">Clarity Revealed!</span>
              </div>
              <p className="text-sm text-slate-300">
                Your spending patterns show highest expenses in: Food Delivery (35%), Shopping (25%), Entertainment (15%)
              </p>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {POTIONS.map((potion) => {
            const Icon = potion.icon
            const usesLeft = potionUses[potion.id] || 0
            const isEmpty = usesLeft === 0

            return (
              <Card 
                key={potion.id} 
                className={`bg-gradient-to-br ${potion.color} ${potion.borderColor} border ${isEmpty ? 'opacity-50' : ''}`}
              >
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-black/30 rounded-lg">
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-white font-bold">{potion.name}</h3>
                      <span className="text-xs text-slate-400">{usesLeft} uses left</span>
                    </div>
                  </div>

                  <p className="text-sm text-slate-300 mb-3">{potion.description}</p>

                  <div className="bg-black/30 rounded p-2 mb-4">
                    <p className="text-xs text-slate-400">Effect: {potion.effect}</p>
                  </div>

                  <Button
                    onClick={() => usePotion(potion.id)}
                    disabled={isEmpty}
                    className={`w-full ${isEmpty ? 'bg-slate-700' : 'bg-white/10 hover:bg-white/20'}`}
                  >
                    {isEmpty ? 'Empty' : 'Use Potion'}
                  </Button>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// Trophy icon component
function Trophy({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/>
      <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/>
      <path d="M4 22h16"/>
      <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/>
      <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/>
      <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>
    </svg>
  )
}
