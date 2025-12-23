"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { 
  Bell, X, Flame, TrendingUp, Target, Trophy, 
  Lightbulb, Calendar, CheckCircle, ChevronRight
} from "lucide-react"
import { generateSmartReminders, generateDailySummary, type SmartReminder } from "@/lib/utils/reminder-engine"

interface SmartNotificationsProps {
  userId: string
  transactions: any[]
  user: any
  onAction?: (actionType: string) => void
}

const ICON_MAP: Record<string, any> = {
  '🔥': Flame,
  '⚠️': Bell,
  '📈': TrendingUp,
  '📊': Target,
  '🏆': Trophy,
  '👑': Trophy,
  '💡': Lightbulb,
  '📅': Calendar,
}

const PRIORITY_COLORS = {
  high: 'border-red-500/50 bg-red-500/10',
  medium: 'border-amber-500/50 bg-amber-500/10',
  low: 'border-slate-600 bg-slate-700/50'
}

export default function SmartNotifications({ userId, transactions, user, onAction }: SmartNotificationsProps) {
  const [reminders, setReminders] = useState<SmartReminder[]>([])
  const [dismissed, setDismissed] = useState<Set<string>>(new Set())
  const [isExpanded, setIsExpanded] = useState(false)

  useEffect(() => {
    // Generate reminders based on user context
    const context = {
      lastActivityDate: user?.lastActivityDate ? new Date(user.lastActivityDate) : undefined,
      streakDays: user?.streakDays || 0,
      level: user?.level || 1,
      transactions,
      budgets: user?.budgets
    }
    
    const newReminders = generateSmartReminders(context)
    setReminders(newReminders)
  }, [transactions, user])

  const visibleReminders = reminders.filter(r => !dismissed.has(r.id))
  const dailySummary = generateDailySummary(transactions)

  const handleDismiss = (id: string) => {
    setDismissed(prev => new Set([...prev, id]))
  }

  const handleAction = (reminder: SmartReminder) => {
    if (reminder.actionType && onAction) {
      onAction(reminder.actionType)
    }
    handleDismiss(reminder.id)
  }

  if (visibleReminders.length === 0) {
    return (
      <Card className="bg-slate-800/50 border-slate-700">
        <CardContent className="py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-400" />
            </div>
            <div>
              <p className="text-white font-medium">All caught up! ✨</p>
              <p className="text-sm text-slate-400">{dailySummary}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="bg-slate-800 border-slate-700">
      <CardContent className="py-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-violet-400" />
            <span className="font-medium text-white">Smart Reminders</span>
            <Badge className="bg-violet-500/20 text-violet-300 text-xs">
              {visibleReminders.length}
            </Badge>
          </div>
          {visibleReminders.length > 2 && (
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-slate-400 text-xs"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              {isExpanded ? 'Show less' : 'Show all'}
            </Button>
          )}
        </div>

        {/* Reminders List */}
        <div className="space-y-3">
          {(isExpanded ? visibleReminders : visibleReminders.slice(0, 2)).map((reminder) => {
            const IconComponent = ICON_MAP[reminder.icon] || Bell
            
            return (
              <div 
                key={reminder.id}
                className={`p-3 rounded-lg border ${PRIORITY_COLORS[reminder.priority]} transition-all`}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    reminder.priority === 'high' ? 'bg-red-500/20' :
                    reminder.priority === 'medium' ? 'bg-amber-500/20' : 'bg-slate-600'
                  }`}>
                    <IconComponent className={`w-4 h-4 ${
                      reminder.priority === 'high' ? 'text-red-400' :
                      reminder.priority === 'medium' ? 'text-amber-400' : 'text-slate-400'
                    }`} />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium text-white">{reminder.title}</p>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-6 w-6 text-slate-500 hover:text-slate-300"
                        onClick={() => handleDismiss(reminder.id)}
                      >
                        <X className="w-3 h-3" />
                      </Button>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">{reminder.message}</p>
                    
                    {reminder.actionLabel && (
                      <Button 
                        size="sm" 
                        className="mt-2 h-7 text-xs bg-violet-600 hover:bg-violet-700"
                        onClick={() => handleAction(reminder)}
                      >
                        {reminder.actionLabel}
                        <ChevronRight className="w-3 h-3 ml-1" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Daily Summary Footer */}
        <div className="mt-4 pt-3 border-t border-slate-700">
          <p className="text-xs text-slate-500 text-center">{dailySummary}</p>
        </div>
      </CardContent>
    </Card>
  )
}
