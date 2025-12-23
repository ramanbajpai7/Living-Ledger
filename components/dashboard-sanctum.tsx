"use client"

import { useEffect, useState, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { TreePine, Skull, User, Sparkles, TrendingUp, TrendingDown, Snowflake, Sun, Leaf, Moon } from "lucide-react"

interface SanctumProps {
  netWorth: number
  totalDebt: number
  level: number
  avatarClass: string
  experience: number
}

// Seasonal themes based on month
const getSeasonalTheme = () => {
  const month = new Date().getMonth()
  if (month >= 2 && month <= 4) return { season: 'spring', icon: Leaf, color: 'from-green-400 to-emerald-600', bg: 'from-green-900/30' }
  if (month >= 5 && month <= 7) return { season: 'summer', icon: Sun, color: 'from-yellow-400 to-orange-600', bg: 'from-amber-900/30' }
  if (month >= 8 && month <= 10) return { season: 'autumn', icon: Moon, color: 'from-orange-400 to-red-600', bg: 'from-orange-900/30' }
  return { season: 'winter', icon: Snowflake, color: 'from-blue-400 to-cyan-600', bg: 'from-blue-900/30' }
}

// Avatar evolution stages
const AVATAR_EVOLUTIONS = [
  { minLevel: 1, name: 'Novice', icon: '🌱', description: 'Just beginning the journey' },
  { minLevel: 10, name: 'Apprentice', icon: '⚔️', description: 'Learning the basics' },
  { minLevel: 20, name: 'Warrior', icon: '🛡️', description: 'Battle-tested saver' },
  { minLevel: 30, name: 'Champion', icon: '🏆', description: 'Proven financial discipline' },
  { minLevel: 40, name: 'Master', icon: '👑', description: 'Mastering wealth building' },
  { minLevel: 50, name: 'Legend', icon: '🌟', description: 'Financial mastery achieved' },
]

// Tree growth stages based on net worth
const getTreeStage = (netWorth: number) => {
  if (netWorth >= 10000000) return { stage: 5, name: 'Ancient Oak', height: 'h-64', leaves: '🌳', description: 'Your wealth forest thrives!' }
  if (netWorth >= 5000000) return { stage: 4, name: 'Mighty Tree', height: 'h-56', leaves: '🌲', description: 'Strong roots, bright future' }
  if (netWorth >= 1000000) return { stage: 3, name: 'Growing Tree', height: 'h-48', leaves: '🌴', description: 'Branching out nicely' }
  if (netWorth >= 100000) return { stage: 2, name: 'Young Sapling', height: 'h-40', leaves: '🌿', description: 'Taking root' }
  if (netWorth >= 10000) return { stage: 1, name: 'Seedling', height: 'h-32', leaves: '🌱', description: 'The beginning of growth' }
  return { stage: 0, name: 'Seed', height: 'h-24', leaves: '🫘', description: 'Plant your first savings' }
}

// Debt creature based on debt amount
const getDebtCreature = (debt: number) => {
  if (debt <= 0) return { creature: '✨', name: 'Debt-Free', size: 'text-4xl', description: 'No monsters here!', color: 'text-emerald-400' }
  if (debt <= 50000) return { creature: '🐛', name: 'Debt Worm', size: 'text-5xl', description: 'Almost squashed!', color: 'text-green-400' }
  if (debt <= 200000) return { creature: '🦎', name: 'Debt Lizard', size: 'text-6xl', description: 'Shrinking quickly', color: 'text-lime-400' }
  if (debt <= 500000) return { creature: '🐍', name: 'Debt Serpent', size: 'text-7xl', description: 'Still dangerous', color: 'text-yellow-400' }
  if (debt <= 1000000) return { creature: '🐊', name: 'Debt Beast', size: 'text-8xl', description: 'A formidable foe', color: 'text-orange-400' }
  return { creature: '🐉', name: 'Debt Dragon', size: 'text-9xl', description: 'The ultimate boss', color: 'text-red-400' }
}

export default function DashboardSanctum({ netWorth, totalDebt, level, avatarClass, experience }: SanctumProps) {
  const [animatedNetWorth, setAnimatedNetWorth] = useState(0)
  const [animatedDebt, setAnimatedDebt] = useState(totalDebt)
  const theme = getSeasonalTheme()
  const tree = getTreeStage(netWorth)
  const creature = getDebtCreature(totalDebt)
  const ThemeIcon = theme.icon

  // Get current avatar evolution
  const avatar = AVATAR_EVOLUTIONS.reduce((prev, curr) => 
    level >= curr.minLevel ? curr : prev, AVATAR_EVOLUTIONS[0])

  // Next evolution
  const nextEvolution = AVATAR_EVOLUTIONS.find(e => e.minLevel > level)

  // Animate net worth on mount
  useEffect(() => {
    const duration = 1500
    const start = 0
    const end = netWorth
    const startTime = Date.now()

    const animate = () => {
      const now = Date.now()
      const progress = Math.min((now - startTime) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setAnimatedNetWorth(Math.floor(start + (end - start) * eased))
      
      if (progress < 1) {
        requestAnimationFrame(animate)
      }
    }
    animate()
  }, [netWorth])

  return (
    <div className="space-y-6">
      {/* Seasonal Banner */}
      <Card className={`bg-gradient-to-r ${theme.bg} to-slate-800 border-0`}>
        <CardContent className="py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ThemeIcon className={`w-6 h-6 bg-gradient-to-r ${theme.color} bg-clip-text`} />
              <span className="text-white font-medium capitalize">{theme.season} Season</span>
            </div>
            <Badge className={`bg-gradient-to-r ${theme.color}`}>
              Seasonal Event Active
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Main Sanctum Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Net Worth Tree */}
        <Card className="bg-gradient-to-br from-emerald-900/30 to-slate-800 border-emerald-500/50">
          <CardHeader>
            <div className="flex items-center gap-2">
              <TreePine className="w-5 h-5 text-emerald-400" />
              <CardTitle className="text-white">Wealth Tree</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            {/* Tree Visualization */}
            <div className="relative flex flex-col items-center py-8">
              {/* Glow effect */}
              <div className="absolute inset-0 bg-gradient-to-t from-emerald-500/20 to-transparent rounded-lg" />
              
              {/* Tree */}
              <div className={`${tree.height} flex flex-col items-center justify-end relative transition-all duration-1000`}>
                <span className={`${tree.stage >= 3 ? 'text-8xl' : tree.stage >= 1 ? 'text-6xl' : 'text-4xl'} animate-pulse`}>
                  {tree.leaves}
                </span>
                {tree.stage >= 2 && (
                  <Sparkles className="absolute top-0 right-0 w-4 h-4 text-yellow-400 animate-bounce" />
                )}
              </div>

              {/* Ground */}
              <div className="w-full h-2 bg-gradient-to-r from-transparent via-emerald-800 to-transparent rounded-full mt-2" />
            </div>

            {/* Tree Info */}
            <div className="text-center mt-4">
              <h3 className="text-lg font-bold text-emerald-400">{tree.name}</h3>
              <p className="text-sm text-slate-400">{tree.description}</p>
            </div>

            {/* Net Worth Display */}
            <div className="mt-6 p-4 bg-black/30 rounded-lg">
              <p className="text-xs text-slate-400 mb-1">Total Net Worth</p>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-emerald-400">
                  ₹{animatedNetWorth.toLocaleString()}
                </span>
                <TrendingUp className="w-5 h-5 text-emerald-400" />
              </div>
              <Progress value={(tree.stage / 5) * 100} className="mt-3 h-2" />
              <p className="text-xs text-slate-500 mt-2">Stage {tree.stage + 1}/6</p>
            </div>
          </CardContent>
        </Card>

        {/* Avatar Evolution */}
        <Card className="bg-gradient-to-br from-violet-900/30 to-slate-800 border-violet-500/50">
          <CardHeader>
            <div className="flex items-center gap-2">
              <User className="w-5 h-5 text-violet-400" />
              <CardTitle className="text-white">Your Avatar</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            {/* Avatar Display */}
            <div className="relative flex flex-col items-center py-8">
              {/* Aura */}
              <div className="absolute inset-0 bg-gradient-radial from-violet-500/20 via-transparent to-transparent rounded-full" />
              
              {/* Avatar Icon */}
              <div className="relative">
                <div className="w-32 h-32 rounded-full bg-gradient-to-br from-violet-600 to-purple-800 flex items-center justify-center border-4 border-violet-400 shadow-2xl">
                  <span className="text-6xl">{avatar.icon}</span>
                </div>
                {/* Level badge */}
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-amber-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                  Lvl {level}
                </div>
              </div>
            </div>

            {/* Avatar Info */}
            <div className="text-center mt-4">
              <h3 className="text-lg font-bold text-violet-400">{avatar.name}</h3>
              <p className="text-sm text-slate-400">{avatar.description}</p>
              <Badge className="mt-2 bg-slate-700">{avatarClass}</Badge>
            </div>

            {/* XP Progress */}
            <div className="mt-6 p-4 bg-black/30 rounded-lg">
              {nextEvolution ? (
                <>
                  <div className="flex justify-between text-xs text-slate-400 mb-1">
                    <span>Next: {nextEvolution.name}</span>
                    <span>Level {nextEvolution.minLevel}</span>
                  </div>
                  <Progress value={((level - avatar.minLevel) / (nextEvolution.minLevel - avatar.minLevel)) * 100} className="h-2" />
                  <p className="text-xs text-violet-400 mt-2">{nextEvolution.minLevel - level} levels to evolution</p>
                </>
              ) : (
                <p className="text-sm text-amber-400 text-center">🌟 Maximum Evolution!</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Debt Creature */}
        <Card className={`bg-gradient-to-br ${totalDebt > 0 ? 'from-red-900/30' : 'from-emerald-900/30'} to-slate-800 border-${totalDebt > 0 ? 'red' : 'emerald'}-500/50`}>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Skull className={`w-5 h-5 ${totalDebt > 0 ? 'text-red-400' : 'text-emerald-400'}`} />
              <CardTitle className="text-white">Debt Creature</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            {/* Creature Display */}
            <div className="relative flex flex-col items-center py-8">
              {/* Danger glow when debt */}
              {totalDebt > 0 && (
                <div className="absolute inset-0 bg-gradient-to-t from-red-500/10 to-transparent rounded-lg animate-pulse" />
              )}
              
              {/* Creature */}
              <div className={`${creature.size} ${creature.color} ${totalDebt > 0 ? 'animate-bounce' : ''}`}>
                {creature.creature}
              </div>
            </div>

            {/* Creature Info */}
            <div className="text-center mt-4">
              <h3 className={`text-lg font-bold ${creature.color}`}>{creature.name}</h3>
              <p className="text-sm text-slate-400">{creature.description}</p>
            </div>

            {/* Debt Display */}
            <div className="mt-6 p-4 bg-black/30 rounded-lg">
              <p className="text-xs text-slate-400 mb-1">Total Debt</p>
              <div className="flex items-baseline gap-2">
                <span className={`text-3xl font-bold ${totalDebt > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                  ₹{totalDebt.toLocaleString()}
                </span>
                {totalDebt > 0 ? (
                  <TrendingDown className="w-5 h-5 text-red-400" />
                ) : (
                  <Sparkles className="w-5 h-5 text-emerald-400" />
                )}
              </div>
              {totalDebt > 0 && (
                <>
                  <Progress 
                    value={Math.min(100, 100 - (totalDebt / 1000000) * 100)} 
                    className="mt-3 h-2" 
                  />
                  <p className="text-xs text-slate-500 mt-2">Defeat the creature to gain freedom!</p>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
