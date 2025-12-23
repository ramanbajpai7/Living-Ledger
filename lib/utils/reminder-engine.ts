// Smart Reminder Engine - Context-aware notifications
// Generates reminders based on user behavior and spending patterns

export interface SmartReminder {
  id: string
  type: 'streak' | 'budget' | 'insight' | 'prediction' | 'achievement' | 'tip'
  title: string
  message: string
  priority: 'low' | 'medium' | 'high'
  actionLabel?: string
  actionType?: 'log_expense' | 'view_budget' | 'set_goal' | 'dismiss'
  icon: string
  timestamp: Date
  expiresAt?: Date
}

interface UserContext {
  lastActivityDate?: Date
  streakDays: number
  level: number
  transactions: any[]
  budgets?: Record<string, number>
}

// Generate smart reminders based on context
export function generateSmartReminders(context: UserContext): SmartReminder[] {
  const reminders: SmartReminder[] = []
  const now = new Date()
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())

  // 1. Streak reminder (if no activity today but has a streak)
  if (context.streakDays > 0 && context.lastActivityDate) {
    const lastActivity = new Date(context.lastActivityDate)
    const hoursSinceActivity = (now.getTime() - lastActivity.getTime()) / (1000 * 60 * 60)
    
    if (hoursSinceActivity > 18 && hoursSinceActivity < 36) {
      reminders.push({
        id: 'streak-reminder',
        type: 'streak',
        title: '🔥 Keep your streak alive!',
        message: `You're on a ${context.streakDays}-day streak! Log an expense to keep it going.`,
        priority: 'high',
        actionLabel: 'Log Expense',
        actionType: 'log_expense',
        icon: '🔥',
        timestamp: now,
        expiresAt: new Date(todayStart.getTime() + 24 * 60 * 60 * 1000)
      })
    }
  }

  // 2. Budget threshold alerts
  const thisMonthTransactions = getThisMonthTransactions(context.transactions)
  const categoryTotals = getCategoryTotals(thisMonthTransactions)
  
  // Default budget thresholds (can be customized per user)
  const defaultBudgets: Record<string, number> = {
    food: 8000,
    food_delivery: 5000,
    transport: 4000,
    shopping: 6000,
    entertainment: 3000,
    groceries: 7000,
  }

  const budgets = context.budgets || defaultBudgets
  
  for (const [category, spent] of Object.entries(categoryTotals)) {
    const budget = budgets[category]
    if (!budget) continue
    
    const percentUsed = (spent / budget) * 100
    const daysLeft = getDaysLeftInMonth()
    
    if (percentUsed >= 90 && percentUsed < 100) {
      reminders.push({
        id: `budget-warning-${category}`,
        type: 'budget',
        title: `⚠️ ${formatCategory(category)} budget nearly exhausted`,
        message: `You've used ${percentUsed.toFixed(0)}% of your ₹${budget.toLocaleString()} ${formatCategory(category)} budget with ${daysLeft} days left.`,
        priority: 'high',
        actionLabel: 'View Budget',
        actionType: 'view_budget',
        icon: '⚠️',
        timestamp: now
      })
    } else if (percentUsed >= 75 && percentUsed < 90) {
      reminders.push({
        id: `budget-alert-${category}`,
        type: 'budget',
        title: `📊 ${formatCategory(category)} spending update`,
        message: `You've spent ₹${spent.toLocaleString()} of ₹${budget.toLocaleString()} on ${formatCategory(category)} this month.`,
        priority: 'medium',
        icon: '📊',
        timestamp: now
      })
    }
  }

  // 3. Insights based on spending patterns
  const weeklyTotal = getWeeklyTotal(context.transactions)
  const lastWeekTotal = getLastWeekTotal(context.transactions)
  
  if (weeklyTotal > lastWeekTotal * 1.3 && lastWeekTotal > 0) {
    const increasePercent = ((weeklyTotal - lastWeekTotal) / lastWeekTotal * 100).toFixed(0)
    reminders.push({
      id: 'spending-increase',
      type: 'insight',
      title: '📈 Spending spike detected',
      message: `This week's spending is ${increasePercent}% higher than last week. Check your expenses!`,
      priority: 'medium',
      icon: '📈',
      timestamp: now
    })
  }

  // 4. Achievement unlocks
  if (context.streakDays === 7) {
    reminders.push({
      id: 'streak-7',
      type: 'achievement',
      title: '🏆 1 Week Streak!',
      message: `You've logged expenses for 7 days straight! +50 XP bonus.`,
      priority: 'low',
      icon: '🏆',
      timestamp: now
    })
  } else if (context.streakDays === 30) {
    reminders.push({
      id: 'streak-30',
      type: 'achievement',
      title: '👑 Monthly Champion!',
      message: `30-day streak achieved! You're a financial tracking master. +200 XP!`,
      priority: 'medium',
      icon: '👑',
      timestamp: now
    })
  }

  // 5. Smart tips based on spending
  const topCategory = getTopSpendingCategory(thisMonthTransactions)
  if (topCategory) {
    const tipsByCategory: Record<string, string> = {
      food_delivery: '🍕 Tip: Cooking at home 2x per week could save you ₹2000/month!',
      transport: '🚕 Tip: Carpooling or metro could reduce transport costs by 40%.',
      shopping: '🛍️ Tip: Try a "no-spend weekend" to curb impulse purchases.',
      entertainment: '🎬 Tip: Look for free events or student discounts!',
      subscriptions: '📱 Tip: Audit your subscriptions - you might be paying for unused services.',
    }
    
    const tip = tipsByCategory[topCategory.category]
    if (tip && topCategory.amount > 3000) {
      reminders.push({
        id: `tip-${topCategory.category}`,
        type: 'tip',
        title: 'Money-saving tip',
        message: tip,
        priority: 'low',
        icon: '💡',
        timestamp: now
      })
    }
  }

  // 6. End of month prediction
  if (getDaysLeftInMonth() <= 5) {
    const projected = projectMonthlySpending(context.transactions)
    const avgMonthly = getAverageMonthlySpending(context.transactions)
    
    if (projected > avgMonthly * 1.2 && avgMonthly > 0) {
      reminders.push({
        id: 'month-end-warning',
        type: 'prediction',
        title: '📅 Month-end forecast',
        message: `At this rate, you'll spend ₹${projected.toLocaleString()} this month - ${((projected / avgMonthly - 1) * 100).toFixed(0)}% above average.`,
        priority: 'medium',
        actionLabel: 'Set Goal',
        actionType: 'set_goal',
        icon: '📅',
        timestamp: now
      })
    }
  }

  // Sort by priority and limit
  const priorityOrder = { high: 0, medium: 1, low: 2 }
  return reminders
    .sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority])
    .slice(0, 5) // Max 5 reminders at a time
}

// Helper functions
function getThisMonthTransactions(transactions: any[]): any[] {
  const now = new Date()
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
  return transactions.filter(tx => 
    new Date(tx.date) >= monthStart && tx.type === 'expense'
  )
}

function getCategoryTotals(transactions: any[]): Record<string, number> {
  return transactions.reduce((acc, tx) => {
    acc[tx.category] = (acc[tx.category] || 0) + tx.amount
    return acc
  }, {} as Record<string, number>)
}

function getDaysLeftInMonth(): number {
  const now = new Date()
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0)
  return lastDay.getDate() - now.getDate()
}

function formatCategory(category: string): string {
  return category.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
}

function getWeeklyTotal(transactions: any[]): number {
  const weekAgo = new Date()
  weekAgo.setDate(weekAgo.getDate() - 7)
  return transactions
    .filter(tx => new Date(tx.date) >= weekAgo && tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amount, 0)
}

function getLastWeekTotal(transactions: any[]): number {
  const twoWeeksAgo = new Date()
  twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14)
  const weekAgo = new Date()
  weekAgo.setDate(weekAgo.getDate() - 7)
  return transactions
    .filter(tx => {
      const date = new Date(tx.date)
      return date >= twoWeeksAgo && date < weekAgo && tx.type === 'expense'
    })
    .reduce((sum, tx) => sum + tx.amount, 0)
}

function getTopSpendingCategory(transactions: any[]): { category: string; amount: number } | null {
  const totals = getCategoryTotals(transactions)
  const entries = Object.entries(totals)
  if (entries.length === 0) return null
  
  const [category, amount] = entries.sort(([, a], [, b]) => b - a)[0]
  return { category, amount }
}

function projectMonthlySpending(transactions: any[]): number {
  const now = new Date()
  const dayOfMonth = now.getDate()
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
  const thisMonthTotal = getThisMonthTransactions(transactions)
    .reduce((sum, tx) => sum + tx.amount, 0)
  
  return Math.round((thisMonthTotal / dayOfMonth) * daysInMonth)
}

function getAverageMonthlySpending(transactions: any[]): number {
  const threeMonthsAgo = new Date()
  threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3)
  
  const oldTransactions = transactions.filter(tx => 
    new Date(tx.date) >= threeMonthsAgo && tx.type === 'expense'
  )
  
  const total = oldTransactions.reduce((sum, tx) => sum + tx.amount, 0)
  return Math.round(total / 3)
}

// Generate daily summary
export function generateDailySummary(transactions: any[]): string {
  const today = new Date()
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  
  const todayTransactions = transactions.filter(tx => 
    new Date(tx.date) >= todayStart && tx.type === 'expense'
  )
  
  if (todayTransactions.length === 0) {
    return "No expenses logged today. 🎉"
  }
  
  const total = todayTransactions.reduce((sum, tx) => sum + tx.amount, 0)
  const count = todayTransactions.length
  
  return `Today: ₹${total.toLocaleString()} across ${count} expense${count > 1 ? 's' : ''}`
}
