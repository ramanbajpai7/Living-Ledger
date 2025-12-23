"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { 
  Users, Trophy, Target, MessageSquare, Crown, Shield, 
  TrendingUp, Home, GraduationCap, Plane, Plus, Star, X, Send, Clock
} from "lucide-react"

interface Guild {
  _id: string
  name: string
  description: string
  type: 'public' | 'private' | 'family'
  members: string[]
  goal: string
  totalSavings: number
  currentMission?: {
    title: string
    target: number
    current: number
    deadline: string
  }
}

interface GuildHubProps {
  userId: string
}

// Mock leaderboard data with anonymous names
const leaderboardData = [
  { rank: 1, name: "SilverSage_42", level: 45, savings: 4500000, cohort: "High Income", streak: 34 },
  { rank: 2, name: "GoldGuard_78", level: 42, savings: 4250000, cohort: "High Income", streak: 28 },
  { rank: 3, name: "WealthWiz_23", level: 41, savings: 4120000, cohort: "Mid Income", streak: 45 },
  { rank: 4, name: "BudgetBoss_91", level: 38, savings: 3890000, cohort: "Mid Income", streak: 21 },
  { rank: 5, name: "SaverStar_56", level: 36, savings: 3600000, cohort: "Entry Level", streak: 14 },
]

// Family goal templates
const familyGoalTemplates = [
  { id: 'education', name: 'Education Fund', icon: GraduationCap, target: 1000000, color: 'from-blue-600 to-blue-800' },
  { id: 'home', name: 'Home Down Payment', icon: Home, target: 2500000, color: 'from-emerald-600 to-emerald-800' },
  { id: 'vacation', name: 'Family Vacation', icon: Plane, target: 200000, color: 'from-amber-600 to-amber-800' },
  { id: 'emergency', name: 'Emergency Fund', icon: Shield, target: 500000, color: 'from-red-600 to-red-800' },
]

// Cooperative missions
const cooperativeMissions = [
  { 
    id: 1, 
    title: "Guild Saves ₹10L Together", 
    description: "Collective savings goal",
    target: 1000000, 
    current: 670000,
    participants: 45,
    reward: { gold: 5000, title: "Community Champion" }
  },
  { 
    id: 2, 
    title: "30-Day No-Impulse Challenge", 
    description: "All members avoid impulse purchases",
    target: 30, 
    current: 18,
    participants: 120,
    reward: { gold: 2500, title: "Disciplined Collective" }
  },
  { 
    id: 3, 
    title: "Subscription Purge Week", 
    description: "Cancel 50 unused subscriptions as a guild",
    target: 50, 
    current: 38,
    participants: 75,
    reward: { gold: 3000, title: "Purge Warriors" }
  },
]

// Default guilds
const defaultGuilds: Guild[] = [
  {
    _id: "1",
    name: "First-Time Homebuyers",
    description: "United quest for that dream home",
    type: "public",
    members: Array(234).fill("member"),
    goal: "Save for down payment",
    totalSavings: 24500000,
    currentMission: {
      title: "Monthly Savings Sprint",
      target: 500000,
      current: 345000,
      deadline: "2024-01-31"
    }
  },
  {
    _id: "2",
    name: "Student Loan Warriors",
    description: "Defeating the debt hydra together",
    type: "public",
    members: Array(189).fill("member"),
    goal: "Eliminate student debt",
    totalSavings: 89200000,
    currentMission: {
      title: "Extra Payment Challenge",
      target: 100,
      current: 67,
      deadline: "2024-01-31"
    }
  },
  {
    _id: "3",
    name: "FIRE Seekers",
    description: "Path to Financial Independence",
    type: "public",
    members: Array(456).fill("member"),
    goal: "Achieve financial independence",
    totalSavings: 156700000,
    currentMission: {
      title: "50% Savings Rate Month",
      target: 200,
      current: 89,
      deadline: "2024-01-31"
    }
  },
]

export default function GuildHub({ userId }: GuildHubProps) {
  const [guilds, setGuilds] = useState<Guild[]>(defaultGuilds)
  const [activeTab, setActiveTab] = useState<'guilds' | 'leaderboard' | 'family' | 'missions'>('guilds')
  const [selectedCohort, setSelectedCohort] = useState('all')
  const [showCreateGuild, setShowCreateGuild] = useState(false)
  const [newGuildName, setNewGuildName] = useState('')
  const [newGuildDesc, setNewGuildDesc] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const [selectedGuild, setSelectedGuild] = useState<Guild | null>(null)
  const [showChatModal, setShowChatModal] = useState(false)
  const [showDetailsModal, setShowDetailsModal] = useState(false)
  const [chatMessage, setChatMessage] = useState('')
  const [chatMessages, setChatMessages] = useState<{id: number, user: string, message: string, time: string}[]>([
    { id: 1, user: 'SilverSage_42', message: 'Just saved ₹5000 this week! 🎉', time: '2 min ago' },
    { id: 2, user: 'WealthyOwl_99', message: 'Great job! Keep it up!', time: '1 min ago' },
    { id: 3, user: 'SmartSaver_777', message: 'Who else is tracking expenses daily?', time: 'Just now' },
  ])

  useEffect(() => {
    fetchGuilds()
  }, [userId])

  const fetchGuilds = async () => {
    try {
      const res = await fetch(`/api/guilds?userId=${userId}`)
      if (res.ok) {
        const data = await res.json()
        setGuilds(data.length > 0 ? data : defaultGuilds)
      }
    } catch (error) {
      console.error("Error fetching guilds:", error)
    }
  }

  const createGuild = async () => {
    if (!newGuildName.trim()) return
    
    setIsCreating(true)
    try {
      const res = await fetch('/api/guilds', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newGuildName,
          description: newGuildDesc || 'A savings community',
          leader: userId,
          type: 'public',
          goal: 'Save together',
        })
      })
      
      if (res.ok) {
        const newGuild = await res.json()
        setGuilds([...guilds, newGuild])
        setShowCreateGuild(false)
        setNewGuildName('')
        setNewGuildDesc('')
      }
    } catch (error) {
      console.error('Error creating guild:', error)
    } finally {
      setIsCreating(false)
    }
  }

  const filteredLeaderboard = selectedCohort === 'all' 
    ? leaderboardData 
    : leaderboardData.filter(l => l.cohort === selectedCohort)

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'guilds', label: 'My Guilds', icon: Users },
          { id: 'missions', label: 'Co-op Missions', icon: Target },
          { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
          { id: 'family', label: 'Family Goals', icon: Home },
        ].map(tab => (
          <Button
            key={tab.id}
            variant={activeTab === tab.id ? 'default' : 'outline'}
            onClick={() => setActiveTab(tab.id as any)}
            className={activeTab === tab.id ? 'bg-violet-600' : 'bg-slate-800 border-slate-700'}
          >
            <tab.icon className="w-4 h-4 mr-2" />
            {tab.label}
          </Button>
        ))}
      </div>

      {/* Guilds Tab */}
      {activeTab === 'guilds' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {guilds.map((guild) => (
            <Card key={guild._id} className="bg-slate-800 border-slate-700 hover:border-blue-500 transition">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-white">{guild.name}</h3>
                    <p className="text-sm text-slate-400">{guild.description}</p>
                  </div>
                  <Badge className={`${guild.type === 'family' ? 'bg-amber-600' : 'bg-blue-600'}`}>
                    {guild.members.length} members
                  </Badge>
                </div>

                {/* Guild Stats */}
                <div className="grid grid-cols-2 gap-4 mb-4 p-3 bg-slate-700 rounded-lg">
                  <div>
                    <p className="text-slate-400 text-xs">Total Savings</p>
                    <p className="text-green-400 font-bold">₹{(guild.totalSavings / 100000).toFixed(1)}L</p>
                  </div>
                  <div>
                    <p className="text-slate-400 text-xs">Goal</p>
                    <p className="text-violet-400 font-bold text-sm">{guild.goal}</p>
                  </div>
                </div>

                {/* Current Mission */}
                {guild.currentMission && (
                  <div className="p-3 bg-gradient-to-r from-violet-900/50 to-slate-800 rounded-lg mb-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Target className="w-4 h-4 text-violet-400" />
                      <span className="text-sm font-bold text-white">{guild.currentMission.title}</span>
                    </div>
                    <Progress 
                      value={(guild.currentMission.current / guild.currentMission.target) * 100} 
                      className="mb-2 h-2" 
                    />
                    <div className="flex justify-between text-xs text-slate-400">
                      <span>{((guild.currentMission.current / guild.currentMission.target) * 100).toFixed(0)}% Complete</span>
                      <span>Ends: {new Date(guild.currentMission.deadline).toLocaleDateString()}</span>
                    </div>
                  </div>
                )}

                <div className="flex gap-2">
                  <Button 
                    size="sm" 
                    className="flex-1 bg-blue-600 hover:bg-blue-700"
                    onClick={() => {
                      setSelectedGuild(guild)
                      setShowChatModal(true)
                    }}
                  >
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Chat
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="flex-1 border-slate-600"
                    onClick={() => {
                      setSelectedGuild(guild)
                      setShowDetailsModal(true)
                    }}
                  >
                    View Details
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}

          {/* Create Guild Card */}
          {!showCreateGuild ? (
            <Card 
              className="bg-slate-800/50 border-slate-700 border-dashed hover:border-violet-500 cursor-pointer transition"
              onClick={() => setShowCreateGuild(true)}
            >
              <CardContent className="pt-6 flex flex-col items-center justify-center h-full min-h-[200px]">
                <Plus className="w-12 h-12 text-slate-500 mb-3" />
                <p className="text-slate-400 font-medium">Create New Guild</p>
                <p className="text-xs text-slate-500">Start your own savings community</p>
              </CardContent>
            </Card>
          ) : (
            <Card className="bg-slate-800 border-violet-500">
              <CardContent className="pt-6">
                <h3 className="text-lg font-bold text-white mb-4">Create New Guild</h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm text-slate-400 mb-1 block">Guild Name</label>
                    <Input
                      value={newGuildName}
                      onChange={(e) => setNewGuildName(e.target.value)}
                      placeholder="Enter guild name..."
                      className="bg-slate-700 border-slate-600 text-white"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-slate-400 mb-1 block">Description</label>
                    <Input
                      value={newGuildDesc}
                      onChange={(e) => setNewGuildDesc(e.target.value)}
                      placeholder="What's your guild about?"
                      className="bg-slate-700 border-slate-600 text-white"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      onClick={createGuild}
                      disabled={isCreating || !newGuildName.trim()}
                      className="flex-1 bg-violet-600 hover:bg-violet-700"
                    >
                      {isCreating ? 'Creating...' : 'Create Guild'}
                    </Button>
                    <Button 
                      variant="outline" 
                      className="border-slate-600"
                      onClick={() => setShowCreateGuild(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Cooperative Missions Tab */}
      {activeTab === 'missions' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-4">
            <Target className="w-5 h-5 text-violet-400" />
            <h2 className="text-xl font-bold text-white">Cooperative Missions</h2>
            <Badge className="bg-violet-500/20 text-violet-300">Guild-wide challenges</Badge>
          </div>

          {cooperativeMissions.map((mission) => (
            <Card key={mission.id} className="bg-gradient-to-r from-violet-900/30 to-slate-800 border-violet-500/50">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-white">{mission.title}</h3>
                    <p className="text-sm text-slate-400">{mission.description}</p>
                  </div>
                  <Badge className="bg-blue-600">{mission.participants} participants</Badge>
                </div>

                <Progress 
                  value={(mission.current / mission.target) * 100} 
                  className="mb-3 h-3" 
                />
                
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm text-slate-400">
                    {mission.current.toLocaleString()} / {mission.target.toLocaleString()} 
                    ({((mission.current / mission.target) * 100).toFixed(0)}%)
                  </span>
                  <div className="flex gap-2">
                    <Badge className="bg-amber-500/20 text-amber-300">+{mission.reward.gold} Gold</Badge>
                    <Badge className="bg-emerald-500/20 text-emerald-300">"{mission.reward.title}"</Badge>
                  </div>
                </div>

                <Button className="w-full bg-violet-600 hover:bg-violet-700">
                  Join Mission
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Leaderboard Tab */}
      {activeTab === 'leaderboard' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-400" />
              <h2 className="text-xl font-bold text-white">Anonymous Leaderboard</h2>
            </div>
            <div className="flex gap-2">
              {['all', 'Entry Level', 'Mid Income', 'High Income'].map(cohort => (
                <Button
                  key={cohort}
                  size="sm"
                  variant={selectedCohort === cohort ? 'default' : 'outline'}
                  onClick={() => setSelectedCohort(cohort)}
                  className={`text-xs ${selectedCohort === cohort ? 'bg-violet-600' : 'border-slate-700'}`}
                >
                  {cohort === 'all' ? 'All' : cohort}
                </Button>
              ))}
            </div>
          </div>

          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="pt-6">
              <div className="space-y-3">
                {filteredLeaderboard.map((entry) => (
                  <div 
                    key={entry.rank} 
                    className={`flex items-center justify-between p-4 rounded-lg ${
                      entry.rank === 1 ? 'bg-gradient-to-r from-amber-900/50 to-slate-800' :
                      entry.rank === 2 ? 'bg-gradient-to-r from-slate-600/50 to-slate-800' :
                      entry.rank === 3 ? 'bg-gradient-to-r from-amber-800/30 to-slate-800' :
                      'bg-slate-700/50'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                        entry.rank === 1 ? 'bg-amber-500 text-white' :
                        entry.rank === 2 ? 'bg-slate-400 text-slate-900' :
                        entry.rank === 3 ? 'bg-amber-700 text-white' :
                        'bg-slate-600 text-white'
                      }`}>
                        {entry.rank === 1 ? <Crown className="w-5 h-5" /> : entry.rank}
                      </div>
                      <div>
                        <p className="text-white font-medium">{entry.name}</p>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-slate-400">Lvl {entry.level}</span>
                          <Badge className="text-xs bg-slate-600">{entry.cohort}</Badge>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-green-400 font-bold">₹{(entry.savings / 100000).toFixed(1)}L</p>
                      <p className="text-xs text-amber-400">🔥 {entry.streak} day streak</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 p-3 bg-slate-700 rounded-lg text-center">
                <p className="text-sm text-slate-400">Your Position: <span className="text-violet-400 font-bold">#127</span></p>
                <p className="text-xs text-slate-500 mt-1">Keep saving to climb the ranks!</p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Family Goals Tab */}
      {activeTab === 'family' && (
        <div className="space-y-6">
          <div className="flex items-center gap-2 mb-4">
            <Home className="w-5 h-5 text-emerald-400" />
            <h2 className="text-xl font-bold text-white">Family Squad Goals</h2>
            <Badge className="bg-emerald-500/20 text-emerald-300">Shared savings</Badge>
          </div>

          {/* Goal Templates */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {familyGoalTemplates.map((goal) => {
              const Icon = goal.icon
              // Mock progress
              const progress = Math.random() * 100

              return (
                <Card key={goal.id} className={`bg-gradient-to-br ${goal.color} border-0`}>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-3 bg-white/20 rounded-lg">
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-bold text-white">{goal.name}</h3>
                        <p className="text-white/70 text-sm">Target: ₹{(goal.target / 100000).toFixed(1)}L</p>
                      </div>
                    </div>

                    <Progress value={progress} className="mb-2 h-2" />
                    
                    <div className="flex justify-between text-sm">
                      <span className="text-white/80">₹{((goal.target * progress / 100) / 100000).toFixed(1)}L saved</span>
                      <span className="text-white font-bold">{progress.toFixed(0)}%</span>
                    </div>

                    <div className="mt-4 flex gap-2">
                      <Button size="sm" className="flex-1 bg-white/20 hover:bg-white/30">
                        Contribute
                      </Button>
                      <Button size="sm" variant="outline" className="border-white/30 text-white">
                        <Users className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          {/* Add New Goal */}
          <Card className="bg-slate-800/50 border-slate-700 border-dashed">
            <CardContent className="pt-6 flex items-center justify-center py-8">
              <div className="text-center">
                <Plus className="w-10 h-10 text-slate-500 mx-auto mb-2" />
                <p className="text-slate-400 font-medium">Add Family Goal</p>
                <p className="text-xs text-slate-500">Create a shared savings target</p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Chat Modal */}
      <Dialog open={showChatModal} onOpenChange={setShowChatModal}>
        <DialogContent className="bg-slate-800 border-slate-700 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-blue-400" />
              {selectedGuild?.name} Chat
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              Connect with {selectedGuild?.members.length} guild members
            </DialogDescription>
          </DialogHeader>
          
          {/* Chat Messages */}
          <ScrollArea className="h-64 border border-slate-700 rounded-lg p-3">
            <div className="space-y-3">
              {chatMessages.map((msg) => (
                <div key={msg.id} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center text-white text-sm font-bold">
                    {msg.user[0]}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-white">{msg.user}</span>
                      <span className="text-xs text-slate-500">{msg.time}</span>
                    </div>
                    <p className="text-sm text-slate-300">{msg.message}</p>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>

          {/* Chat Input */}
          <div className="flex gap-2">
            <Input
              value={chatMessage}
              onChange={(e) => setChatMessage(e.target.value)}
              placeholder="Type a message..."
              className="bg-slate-700 border-slate-600 text-white"
              onKeyPress={(e) => {
                if (e.key === 'Enter' && chatMessage.trim()) {
                  setChatMessages([...chatMessages, {
                    id: Date.now(),
                    user: 'You',
                    message: chatMessage,
                    time: 'Just now'
                  }])
                  setChatMessage('')
                }
              }}
            />
            <Button 
              className="bg-blue-600 hover:bg-blue-700"
              onClick={() => {
                if (chatMessage.trim()) {
                  setChatMessages([...chatMessages, {
                    id: Date.now(),
                    user: 'You',
                    message: chatMessage,
                    time: 'Just now'
                  }])
                  setChatMessage('')
                }
              }}
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* View Details Modal */}
      <Dialog open={showDetailsModal} onOpenChange={setShowDetailsModal}>
        <DialogContent className="bg-slate-800 border-slate-700 max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-violet-400" />
              {selectedGuild?.name}
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              {selectedGuild?.description}
            </DialogDescription>
          </DialogHeader>
          
          {selectedGuild && (
            <div className="space-y-4">
              {/* Guild Stats */}
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-slate-700 rounded-lg p-3 text-center">
                  <p className="text-2xl font-bold text-green-400">₹{(selectedGuild.totalSavings / 100000).toFixed(1)}L</p>
                  <p className="text-xs text-slate-400">Total Savings</p>
                </div>
                <div className="bg-slate-700 rounded-lg p-3 text-center">
                  <p className="text-2xl font-bold text-blue-400">{selectedGuild.members.length}</p>
                  <p className="text-xs text-slate-400">Members</p>
                </div>
                <div className="bg-slate-700 rounded-lg p-3 text-center">
                  <p className="text-2xl font-bold text-violet-400 capitalize">{selectedGuild.type}</p>
                  <p className="text-xs text-slate-400">Type</p>
                </div>
              </div>

              {/* Goal */}
              <div className="bg-slate-700/50 rounded-lg p-4">
                <p className="text-sm text-slate-400 mb-1">Guild Goal</p>
                <p className="text-white font-medium">{selectedGuild.goal}</p>
              </div>

              {/* Current Mission */}
              {selectedGuild.currentMission && (
                <div className="bg-gradient-to-r from-violet-900/50 to-slate-700 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Target className="w-4 h-4 text-violet-400" />
                    <span className="text-sm font-medium text-white">Active Mission</span>
                  </div>
                  <p className="text-white mb-2">{selectedGuild.currentMission.title}</p>
                  <Progress 
                    value={(selectedGuild.currentMission.current / selectedGuild.currentMission.target) * 100} 
                    className="h-2 mb-2" 
                  />
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>{selectedGuild.currentMission.current} / {selectedGuild.currentMission.target}</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Ends: {new Date(selectedGuild.currentMission.deadline).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-2">
                <Button className="flex-1 bg-violet-600 hover:bg-violet-700">
                  Contribute Savings
                </Button>
                <Button variant="outline" className="border-slate-600">
                  Leave Guild
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
