"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Plus, Flame, BookOpen, Compass, Coffee, Gem, Heart, TrendingUp, TrendingDown } from "lucide-react"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import type { AdventureImpact } from "@/lib/models"

interface Transaction {
  _id: string
  amount: number
  category: string
  description: string
  merchant: string
  type: "expense" | "income"
  narrative?: string
  adventureImpact?: AdventureImpact
  merchantNickname?: string
  emotionalContext?: 'need' | 'want' | 'impulse' | 'planned'
  createdAt: string
}

interface DashboardProps {
  userId: string
}

// Adventure Impact icons and colors
const IMPACT_CONFIG: Record<AdventureImpact, { icon: any; color: string; label: string; bgColor: string }> = {
  health: { icon: Heart, color: 'text-red-400', label: 'Health', bgColor: 'bg-red-500/20' },
  knowledge: { icon: BookOpen, color: 'text-blue-400', label: 'Knowledge', bgColor: 'bg-blue-500/20' },
  exploration: { icon: Compass, color: 'text-amber-400', label: 'Exploration', bgColor: 'bg-amber-500/20' },
  comfort: { icon: Coffee, color: 'text-purple-400', label: 'Comfort', bgColor: 'bg-purple-500/20' },
  legacy: { icon: Gem, color: 'text-emerald-400', label: 'Legacy', bgColor: 'bg-emerald-500/20' },
}

const EMOTIONAL_CONTEXT_LABELS = {
  need: { icon: '🎯', label: 'Essential' },
  want: { icon: '✨', label: 'Desired' },
  impulse: { icon: '⚡', label: 'Impulse' },
  planned: { icon: '📋', label: 'Planned' }
}

const CATEGORIES = [
  'groceries', 'food_delivery', 'dining', 'coffee', 'transport', 'travel',
  'shopping', 'entertainment', 'subscriptions', 'utilities', 'rent',
  'medical', 'education', 'savings', 'investment', 'other'
]

export default function Dashboard({ userId }: DashboardProps) {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [spendingData, setSpendingData] = useState<any[]>([])
  const [impactData, setImpactData] = useState<any[]>([])
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [newTransaction, setNewTransaction] = useState({
    amount: '',
    category: '',
    merchant: '',
    description: '',
    type: 'expense' as 'expense' | 'income'
  })

  useEffect(() => {
    fetchTransactions()
  }, [userId])

  const fetchTransactions = async () => {
    try {
      const res = await fetch(`/api/transactions?userId=${userId}&limit=100`)
      if (res.ok) {
        const data = await res.json()
        setTransactions(data)
        processTransactionData(data)
      }
    } catch (error) {
      console.error("Error fetching transactions:", error)
    }
  }

  const processTransactionData = (data: Transaction[]) => {
    const monthlyMap: Record<string, number> = {}
    const impactMap: Record<AdventureImpact, number> = {
      health: 0,
      knowledge: 0,
      exploration: 0,
      comfort: 0,
      legacy: 0
    }

    data.forEach((tx) => {
      const date = new Date(tx.createdAt)
      const month = date.toLocaleString("en-US", { month: "short" })

      if (tx.type === "expense") {
        monthlyMap[month] = (monthlyMap[month] || 0) + tx.amount
        if (tx.adventureImpact) {
          impactMap[tx.adventureImpact] += tx.amount
        }
      }
    })

    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    const currentMonth = new Date().getMonth()
    const relevantMonths = months.slice(Math.max(0, currentMonth - 5), currentMonth + 1)
    const spending = relevantMonths.map((m) => ({ month: m, amount: monthlyMap[m] || 0 }))
    setSpendingData(spending)

    // Impact data for pie chart
    const impacts = Object.entries(impactMap)
      .filter(([_, value]) => value > 0)
      .map(([impact, value]) => ({
        name: IMPACT_CONFIG[impact as AdventureImpact].label,
        value,
        impact: impact as AdventureImpact
      }))
    setImpactData(impacts)
  }

  const handleAddTransaction = async () => {
    if (!newTransaction.amount || !newTransaction.category || !newTransaction.merchant) return

    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          amount: parseFloat(newTransaction.amount),
          category: newTransaction.category,
          merchant: newTransaction.merchant,
          description: newTransaction.description || `Purchase at ${newTransaction.merchant}`,
          type: newTransaction.type
        })
      })

      if (res.ok) {
        setShowAddDialog(false)
        setNewTransaction({ amount: '', category: '', merchant: '', description: '', type: 'expense' })
        fetchTransactions()
      }
    } catch (error) {
      console.error('Error adding transaction:', error)
    }
  }

  const totalSpent = transactions.filter((t) => t.type === "expense").reduce((sum, t) => sum + t.amount, 0)
  const totalIncome = transactions.filter((t) => t.type === "income").reduce((sum, t) => sum + t.amount, 0)
  const savings = totalIncome - totalSpent
  const savingsRate = totalIncome > 0 ? ((savings / totalIncome) * 100).toFixed(1) : 0

  return (
    <div className="space-y-6">
      {/* Living Ledger Header with Add Button */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-white">Living Ledger™</h2>
          <p className="text-slate-400">Your financial realm at a glance</p>
        </div>
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogTrigger asChild>
            <Button className="bg-violet-600 hover:bg-violet-700">
              <Plus className="w-4 h-4 mr-2" />
              Log Adventure
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-slate-800 border-slate-700">
            <DialogHeader>
              <DialogTitle className="text-white">Log New Transaction</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-white">Amount (₹)</Label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={newTransaction.amount}
                    onChange={(e) => setNewTransaction({ ...newTransaction, amount: e.target.value })}
                    className="bg-slate-700 border-slate-600 text-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-white">Type</Label>
                  <Select
                    value={newTransaction.type}
                    onValueChange={(v: 'expense' | 'income') => setNewTransaction({ ...newTransaction, type: v })}
                  >
                    <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-700 border-slate-600">
                      <SelectItem value="expense">Expense</SelectItem>
                      <SelectItem value="income">Income</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-white">Merchant/Source</Label>
                <Input
                  placeholder="e.g., Zomato, Amazon, Salary"
                  value={newTransaction.merchant}
                  onChange={(e) => setNewTransaction({ ...newTransaction, merchant: e.target.value })}
                  className="bg-slate-700 border-slate-600 text-white"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-white">Category</Label>
                <Select
                  value={newTransaction.category}
                  onValueChange={(v) => setNewTransaction({ ...newTransaction, category: v })}
                >
                  <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-700 border-slate-600">
                    {CATEGORIES.map(cat => (
                      <SelectItem key={cat} value={cat}>
                        {cat.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-white">Description (Optional)</Label>
                <Input
                  placeholder="What was this for?"
                  value={newTransaction.description}
                  onChange={(e) => setNewTransaction({ ...newTransaction, description: e.target.value })}
                  className="bg-slate-700 border-slate-600 text-white"
                />
              </div>
              <Button onClick={handleAddTransaction} className="w-full bg-violet-600 hover:bg-violet-700">
                Add Transaction
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-green-400" />
              <p className="text-slate-400 text-sm">Total Income</p>
            </div>
            <p className="text-2xl font-bold text-white">₹{totalIncome.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-2">
              <TrendingDown className="w-4 h-4 text-violet-400" />
              <p className="text-slate-400 text-sm">Total Spent</p>
            </div>
            <p className="text-2xl font-bold text-violet-400">₹{totalSpent.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-2">
              <Flame className="w-4 h-4 text-amber-400" />
              <p className="text-slate-400 text-sm">Savings Rate</p>
            </div>
            <p className="text-2xl font-bold text-green-400">{savingsRate}%</p>
          </CardContent>
        </Card>
        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-2">
              <Gem className="w-4 h-4 text-cyan-400" />
              <p className="text-slate-400 text-sm">Net Balance</p>
            </div>
            <p className={`text-2xl font-bold ${savings >= 0 ? 'text-cyan-400' : 'text-red-400'}`}>
              ₹{savings.toLocaleString()}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Spending Trend */}
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">Spending Trend</CardTitle>
            <CardDescription>Monthly overview</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={spendingData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="month" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #475569" }} />
                <Line type="monotone" dataKey="amount" stroke="#a78bfa" strokeWidth={2} dot={{ fill: "#a78bfa" }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Adventure Impact Distribution */}
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">Adventure Impact</CardTitle>
            <CardDescription>Where your gold goes</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={impactData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {impactData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={
                        entry.impact === 'health' ? '#ef4444' :
                        entry.impact === 'knowledge' ? '#3b82f6' :
                        entry.impact === 'exploration' ? '#f59e0b' :
                        entry.impact === 'comfort' ? '#a855f7' :
                        '#10b981'
                      } 
                    />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #475569" }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-3 gap-2 mt-2">
              {impactData.map((item) => {
                const config = IMPACT_CONFIG[item.impact]
                const Icon = config.icon
                return (
                  <div key={item.impact} className="flex items-center gap-1">
                    <Icon className={`w-3 h-3 ${config.color}`} />
                    <span className="text-xs text-slate-300">{item.name}</span>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Adventures (Transactions) */}
      <Card className="bg-slate-800 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white">Recent Adventures</CardTitle>
          <CardDescription>Your latest financial quests</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {transactions.slice(0, 6).map((tx) => {
            const impactConfig = tx.adventureImpact ? IMPACT_CONFIG[tx.adventureImpact] : null
            const ImpactIcon = impactConfig?.icon || Coffee
            const emotionalLabel = tx.emotionalContext ? EMOTIONAL_CONTEXT_LABELS[tx.emotionalContext] : null

            return (
              <div key={tx._id} className="flex items-start gap-4 p-4 bg-slate-700/50 rounded-lg hover:bg-slate-700 transition">
                {/* Impact Icon */}
                <div className={`p-2 rounded-lg ${impactConfig?.bgColor || 'bg-slate-600'}`}>
                  <ImpactIcon className={`w-5 h-5 ${impactConfig?.color || 'text-slate-400'}`} />
                </div>

                {/* Transaction Details */}
                <div className="flex-1 min-w-0">
                  {/* Narrative or Merchant */}
                  <p className="text-white font-medium text-sm leading-relaxed">
                    {tx.narrative || tx.merchantNickname || tx.merchant}
                  </p>
                  
                  {/* Badges */}
                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    {tx.adventureImpact && (
                      <Badge className={`${impactConfig?.bgColor} ${impactConfig?.color} text-xs border-0`}>
                        {impactConfig?.label}
                      </Badge>
                    )}
                    {emotionalLabel && (
                      <span className="text-xs text-slate-400">
                        {emotionalLabel.icon} {emotionalLabel.label}
                      </span>
                    )}
                    <Badge variant="outline" className="border-slate-600 text-slate-400 text-xs">
                      {tx.category?.replace(/_/g, ' ')}
                    </Badge>
                  </div>
                </div>

                {/* Amount and Date */}
                <div className="text-right flex-shrink-0">
                  <p className={`font-bold text-lg ${tx.type === "expense" ? "text-red-400" : "text-green-400"}`}>
                    {tx.type === "expense" ? "-" : "+"}₹{tx.amount.toLocaleString()}
                  </p>
                  <p className="text-xs text-slate-400">{new Date(tx.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
            )
          })}

          {transactions.length === 0 && (
            <div className="text-center py-8 text-slate-400">
              <p>No adventures yet. Start logging your transactions!</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
