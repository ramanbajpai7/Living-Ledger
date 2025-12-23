"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  User, Trophy, Flame, Coins, Star, Shield, Target, 
  Calendar, Award, Settings, LogOut, ChevronRight
} from "lucide-react"
import { signOut } from "next-auth/react"
import Link from "next/link"
import SimpleHeader from "@/components/simple-header"

interface UserProfile {
  _id: string
  username: string
  email: string
  level: number
  experience: number
  gold: number
  health: number
  maxHealth: number
  avatarClass: string
  persona: string
  archetype: string
  streakDays: number
  titles: string[]
  skills: Record<string, number>
  createdAt: string
}

export default function ProfilePage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [user, setUser] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalTransactions: 0,
    questsCompleted: 0,
    bossesDefeated: 0,
    totalSaved: 0
  })

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login")
    }
  }, [status, router])

  useEffect(() => {
    if (session?.user?.id) {
      fetchUserProfile()
      fetchStats()
    }
  }, [session])

  const fetchUserProfile = async () => {
    try {
      const res = await fetch(`/api/users?id=${session?.user?.id}`)
      if (res.ok) {
        setUser(await res.json())
      }
    } catch (error) {
      console.error("Error fetching profile:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchStats = async () => {
    try {
      const res = await fetch(`/api/dashboard/stats?userId=${session?.user?.id}`)
      if (res.ok) {
        const data = await res.json()
        setStats(data)
      }
    } catch (error) {
      console.error("Error fetching stats:", error)
    }
  }

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-500" />
      </div>
    )
  }

  if (!user) return null

  const xpForNextLevel = user.level * 1000
  const xpProgress = (user.experience % xpForNextLevel) / xpForNextLevel * 100

  // Avatar evolution based on level
  const getAvatarEmoji = (level: number) => {
    if (level >= 50) return "👑"
    if (level >= 40) return "🏛️"
    if (level >= 30) return "🌧️"
    if (level >= 20) return "💎"
    if (level >= 10) return "⚔️"
    return "🌱"
  }

  return (
    <>
      <SimpleHeader title="Profile" />
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-violet-950 to-slate-900 p-4 md:p-8">
        <div className="max-w-4xl mx-auto space-y-6">
        {/* Profile Header */}
        <Card className="bg-gradient-to-br from-violet-900/50 to-slate-800 border-violet-500/50">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row items-center gap-6">
              {/* Avatar */}
              <div className="relative">
                <div className="w-28 h-28 rounded-full bg-gradient-to-br from-violet-600 to-purple-800 flex items-center justify-center border-4 border-violet-400 shadow-2xl">
                  <span className="text-5xl">{getAvatarEmoji(user.level)}</span>
                </div>
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-amber-500 text-white px-4 py-1 rounded-full font-bold">
                  Lvl {user.level}
                </div>
              </div>

              {/* User Info */}
              <div className="flex-1 text-center md:text-left">
                <h1 className="text-3xl font-bold text-white">{user.username}</h1>
                <p className="text-slate-400">{user.email}</p>
                <div className="flex flex-wrap justify-center md:justify-start gap-2 mt-3">
                  {user.persona && (
                    <Badge className="bg-blue-600">{user.persona.replace(/_/g, ' ')}</Badge>
                  )}
                  {user.archetype && (
                    <Badge className="bg-purple-600">{user.archetype}</Badge>
                  )}
                  <Badge className="bg-amber-600">{user.avatarClass}</Badge>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="flex gap-4 md:gap-6">
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 text-amber-400">
                    <Coins className="w-5 h-5" />
                    <span className="text-xl font-bold">{user.gold.toLocaleString()}</span>
                  </div>
                  <p className="text-xs text-slate-400">Gold</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 text-red-400">
                    <Flame className="w-5 h-5" />
                    <span className="text-xl font-bold">{user.streakDays}</span>
                  </div>
                  <p className="text-xs text-slate-400">Streak</p>
                </div>
              </div>
            </div>

            {/* XP Progress */}
            <div className="mt-6">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-400">Experience</span>
                <span className="text-violet-400">{user.experience.toLocaleString()} XP</span>
              </div>
              <Progress value={xpProgress} className="h-3" />
              <p className="text-xs text-slate-500 mt-1 text-right">
                {Math.floor(xpForNextLevel - (user.experience % xpForNextLevel)).toLocaleString()} XP to level {user.level + 1}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: Target, label: "Quests Completed", value: stats.questsCompleted, color: "text-green-400" },
            { icon: Shield, label: "Bosses Defeated", value: stats.bossesDefeated, color: "text-red-400" },
            { icon: Calendar, label: "Transactions", value: stats.totalTransactions, color: "text-blue-400" },
            { icon: Coins, label: "Total Saved", value: `₹${(stats.totalSaved / 1000).toFixed(0)}K`, color: "text-emerald-400" },
          ].map((stat) => (
            <Card key={stat.label} className="bg-slate-800 border-slate-700">
              <CardContent className="pt-6 text-center">
                <stat.icon className={`w-8 h-8 mx-auto mb-2 ${stat.color}`} />
                <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
                <p className="text-xs text-slate-400">{stat.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Tabs for Skills & Titles */}
        <Tabs defaultValue="skills" className="space-y-4">
          <TabsList className="bg-slate-800 border-slate-700">
            <TabsTrigger value="skills" className="data-[state=active]:bg-violet-600">Skills</TabsTrigger>
            <TabsTrigger value="titles" className="data-[state=active]:bg-violet-600">Titles</TabsTrigger>
          </TabsList>

          <TabsContent value="skills">
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Skill Progress</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {Object.entries(user.skills || {}).map(([skill, level]) => (
                  <div key={skill}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-white capitalize">{skill.replace(/([A-Z])/g, ' $1')}</span>
                      <span className="text-violet-400">Level {level}</span>
                    </div>
                    <Progress value={(level as number / 10) * 100} className="h-2" />
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="titles">
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Earned Titles</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {user.titles?.map((title) => (
                    <Badge key={title} className="bg-gradient-to-r from-amber-600 to-amber-800 text-white px-3 py-1">
                      <Award className="w-3 h-3 mr-1" />
                      {title.replace(/_/g, ' ')}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Link href="/settings" className="flex-1">
            <Button className="w-full bg-slate-700 hover:bg-slate-600 h-12">
              <Settings className="w-5 h-5 mr-2" />
              Settings
              <ChevronRight className="w-5 h-5 ml-auto" />
            </Button>
          </Link>
          <Button 
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="flex-1 bg-red-600/20 text-red-400 hover:bg-red-600/30 h-12"
          >
            <LogOut className="w-5 h-5 mr-2" />
            Sign Out
          </Button>
        </div>

        {/* Member Since */}
        <p className="text-center text-slate-500 text-sm">
          Adventurer since {new Date(user.createdAt).toLocaleDateString('en-US', { 
            month: 'long', 
            year: 'numeric' 
          })}
        </p>
        </div>
      </div>
    </>
  )
}
