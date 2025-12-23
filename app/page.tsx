"use client"

import { useState, useEffect } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Sword, Flame, Users, Sparkles, TrendingUp, Bot } from "lucide-react"
import { useQuestWealth } from "@/hooks/use-quest-wealth"
import Dashboard from "@/components/dashboard"
import QuestPanel from "@/components/quest-panel"
import BossBattles from "@/components/boss-battles"
import GuildHub from "@/components/guild-hub"
import OracleCompanion from "@/components/oracle-companion"
import Navigation from "@/components/navigation"
import EasyAIAssistant from "@/components/easy-ai-assistant"
import ReceiptScanner from "@/components/receipt-scanner"
import SmartNotifications from "@/components/smart-notifications"

export default function Home() {
  const [currentTab, setCurrentTab] = useState("dashboard")
  const [userId, setUserId] = useState<string | null>(null)
  const [transactions, setTransactions] = useState<any[]>([])
  const { user, loading } = useQuestWealth(userId)

  useEffect(() => {
    // In production, get userId from auth context/session
    // For now, use a demo user ID from localStorage
    const savedUserId = localStorage.getItem("questwealth_userId")
    if (savedUserId) {
      setUserId(savedUserId)
    } else {
      // Redirect to onboarding if no user ID is found
      window.location.href = "/onboard"
    }
  }, [])

  useEffect(() => {
    if (userId) {
      fetchTransactions()
    }
  }, [userId])

  const fetchTransactions = async () => {
    try {
      const res = await fetch(`/api/transactions?userId=${userId}&limit=100`)
      if (res.ok) {
        const data = await res.json()
        setTransactions(data)
      }
    } catch (error) {
      console.error("Error fetching transactions:", error)
    }
  }

  const handleAddExpense = async (expense: any) => {
    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(expense)
      })
      if (res.ok) {
        fetchTransactions() // Refresh list
      }
    } catch (error) {
      console.error("Error adding expense:", error)
      throw error
    }
  }

  if (!userId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 flex items-center justify-center">
        <div className="text-center text-white">
          <h2 className="text-2xl font-bold mb-4">Redirecting to onboarding...</h2>
        </div>
      </div>
    )
  }

  const displayUser = user || { level: 1, experience: 0, gold: 500, maxHealth: 100 }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800">
      {/* Navigation */}
      <Navigation currentTab={currentTab} setCurrentTab={setCurrentTab} />

      {/* Main Content */}
      <main className="pt-20 px-4 md:px-8 pb-32">
        <div className="max-w-7xl mx-auto">
          {/* Header with Player Stats */}
          <div className="mb-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h1 className="text-4xl font-bold text-white mb-2">Welcome, Adventurer</h1>
                <p className="text-slate-300">Begin your quest to financial mastery</p>
              </div>
              <div className="bg-slate-800 border border-violet-500 rounded-lg p-4 w-full md:w-80">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-violet-300 font-bold">Level {displayUser.level}</span>
                  <Badge className="bg-amber-500">{displayUser.gold.toLocaleString()} Gold</Badge>
                </div>
                <Progress value={(displayUser.experience / 10000) * 100} className="mb-1" />
                <p className="text-xs text-slate-400">{displayUser.experience} / 10000 EXP</p>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <Tabs value={currentTab} onValueChange={setCurrentTab} className="w-full">
            <TabsList className="grid w-full grid-cols-3 md:grid-cols-6 bg-slate-800 border border-slate-700 mb-8">
              <TabsTrigger value="dashboard" className="text-xs md:text-sm">
                <TrendingUp className="w-4 h-4 mr-2" />
                <span className="hidden sm:inline">Dashboard</span>
              </TabsTrigger>
              <TabsTrigger value="ai" className="text-xs md:text-sm">
                <Bot className="w-4 h-4 mr-2" />
                <span className="hidden sm:inline">AI Chat</span>
              </TabsTrigger>
              <TabsTrigger value="quests" className="text-xs md:text-sm">
                <Sword className="w-4 h-4 mr-2" />
                <span className="hidden sm:inline">Quests</span>
              </TabsTrigger>
              <TabsTrigger value="battles" className="text-xs md:text-sm">
                <Flame className="w-4 h-4 mr-2" />
                <span className="hidden sm:inline">Battles</span>
              </TabsTrigger>
              <TabsTrigger value="guild" className="text-xs md:text-sm">
                <Users className="w-4 h-4 mr-2" />
                <span className="hidden sm:inline">Guild</span>
              </TabsTrigger>
              <TabsTrigger value="oracle" className="text-xs md:text-sm">
                <Sparkles className="w-4 h-4 mr-2" />
                <span className="hidden sm:inline">Oracle</span>
              </TabsTrigger>
            </TabsList>

            {/* Tab Contents */}
            <TabsContent value="dashboard" className="space-y-6">
              <Dashboard userId={userId} />
            </TabsContent>

            <TabsContent value="ai" className="space-y-6">
              {/* Smart Notifications at top */}
              <SmartNotifications 
                userId={userId}
                transactions={transactions}
                user={user}
                onAction={(action) => {
                  if (action === 'log_expense') {
                    // Focus on input
                  }
                }}
              />
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Easy AI Assistant - Main input */}
                <EasyAIAssistant 
                  userId={userId}
                  onAddExpense={handleAddExpense}
                  onRefresh={fetchTransactions}
                />
                
                {/* Right column */}
                <div className="space-y-6">
                  {/* Receipt Scanner */}
                  <ReceiptScanner 
                    userId={userId}
                    onExpenseAdded={fetchTransactions}
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="quests" className="space-y-6">
              <QuestPanel userId={userId} />
            </TabsContent>

            <TabsContent value="battles" className="space-y-6">
              <BossBattles userId={userId} />
            </TabsContent>

            <TabsContent value="guild" className="space-y-6">
              <GuildHub userId={userId} />
            </TabsContent>

            <TabsContent value="oracle" className="space-y-6">
              <OracleCompanion userId={userId} />
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  )
}

