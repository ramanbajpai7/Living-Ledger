// Query Processor - Handle natural language queries about expenses
// Examples: "How much did I spend on food?", "Show my expenses this week"

export interface QueryResult {
  type: 'summary' | 'list' | 'comparison' | 'trend' | 'answer' | 'action'
  data: any
  message: string
  visualization?: 'chart' | 'list' | 'card' | 'none'
}

interface QueryPattern {
  patterns: RegExp[]
  type: QueryResult['type']
  handler: (match: RegExpMatchArray, transactions: any[]) => QueryResult
}

// Helper functions
function getDateRange(text: string): { start: Date; end: Date } {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  
  if (/today/i.test(text)) {
    return { start: today, end: now }
  }
  
  if (/yesterday/i.test(text)) {
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)
    return { start: yesterday, end: today }
  }
  
  if (/this week/i.test(text)) {
    const weekStart = new Date(today)
    weekStart.setDate(weekStart.getDate() - weekStart.getDay())
    return { start: weekStart, end: now }
  }
  
  if (/last week/i.test(text)) {
    const lastWeekEnd = new Date(today)
    lastWeekEnd.setDate(lastWeekEnd.getDate() - lastWeekEnd.getDay())
    const lastWeekStart = new Date(lastWeekEnd)
    lastWeekStart.setDate(lastWeekStart.getDate() - 7)
    return { start: lastWeekStart, end: lastWeekEnd }
  }
  
  if (/this month/i.test(text)) {
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    return { start: monthStart, end: now }
  }
  
  if (/last month/i.test(text)) {
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0)
    return { start: lastMonthStart, end: lastMonthEnd }
  }
  
  // Default: this month
  return { start: new Date(now.getFullYear(), now.getMonth(), 1), end: now }
}

function extractCategory(text: string): string | null {
  const categories = [
    'food', 'transport', 'shopping', 'groceries', 'entertainment',
    'utilities', 'rent', 'medical', 'education', 'subscriptions',
    'food_delivery', 'travel', 'personal', 'gifts', 'emi', 'investment'
  ]
  
  const categoryAliases: Record<string, string> = {
    'cab': 'transport',
    'taxi': 'transport',
    'uber': 'transport',
    'ola': 'transport',
    'zomato': 'food_delivery',
    'swiggy': 'food_delivery',
    'delivery': 'food_delivery',
    'movies': 'entertainment',
    'netflix': 'entertainment',
    'gym': 'subscriptions',
    'doctor': 'medical',
    'hospital': 'medical',
    'books': 'education',
  }
  
  const lowerText = text.toLowerCase()
  
  // Check direct matches
  for (const cat of categories) {
    if (lowerText.includes(cat.replace('_', ' ')) || lowerText.includes(cat)) {
      return cat
    }
  }
  
  // Check aliases
  for (const [alias, cat] of Object.entries(categoryAliases)) {
    if (lowerText.includes(alias)) {
      return cat
    }
  }
  
  return null
}

function filterTransactions(transactions: any[], dateRange: { start: Date; end: Date }, category?: string | null): any[] {
  return transactions.filter(tx => {
    // Handle both date and createdAt fields
    const txDate = new Date(tx.date || tx.createdAt)
    const inRange = txDate >= dateRange.start && txDate <= dateRange.end
    const matchesCategory = !category || tx.category === category
    const isExpense = tx.type === 'expense' || !tx.type // Default to expense if no type
    return inRange && matchesCategory && isExpense
  })
}

function calculateTotal(transactions: any[]): number {
  return transactions.reduce((sum, tx) => sum + tx.amount, 0)
}

function groupByCategory(transactions: any[]): Record<string, number> {
  return transactions.reduce((acc, tx) => {
    acc[tx.category] = (acc[tx.category] || 0) + tx.amount
    return acc
  }, {} as Record<string, number>)
}

// Query patterns and handlers
const QUERY_PATTERNS: QueryPattern[] = [
  // Spending queries
  {
    patterns: [
      /how much (?:did i |have i )?(?:spend|spent|pay|paid)(?: on (.+?))?(?:\s+(?:this|last))?\s*(week|month|today|yesterday)?/i,
      /(?:total|sum|amount) (?:spend|spent)(?: on (.+?))?(?:\s+(?:this|last))?\s*(week|month)?/i,
      /what(?:'s| is| was) my (.+?) (?:spending|expense)/i,
    ],
    type: 'summary',
    handler: (match, transactions) => {
      const category = extractCategory(match[0])
      const dateRange = getDateRange(match[0])
      const filtered = filterTransactions(transactions, dateRange, category)
      const total = calculateTotal(filtered)
      
      const periodText = /this month/i.test(match[0]) ? 'this month' :
                        /last month/i.test(match[0]) ? 'last month' :
                        /this week/i.test(match[0]) ? 'this week' :
                        /today/i.test(match[0]) ? 'today' : 'recently'
      
      const categoryText = category ? ` on ${category.replace('_', ' ')}` : ''
      
      return {
        type: 'summary',
        data: { total, count: filtered.length, category, dateRange },
        message: `You spent ₹${total.toLocaleString()}${categoryText} ${periodText} across ${filtered.length} transaction${filtered.length !== 1 ? 's' : ''}.`,
        visualization: 'card'
      }
    }
  },
  
  // List queries
  {
    patterns: [
      /show (?:me )?(?:my )?(?:all )?(.+?) expenses?/i,
      /list (?:my )?(?:all )?(.+?) (?:expenses?|transactions?)/i,
      /what did i (?:spend|buy)(?: on)? (.+?)\??/i,
    ],
    type: 'list',
    handler: (match, transactions) => {
      const category = extractCategory(match[0])
      const dateRange = getDateRange(match[0])
      const filtered = filterTransactions(transactions, dateRange, category)
        .sort((a, b) => new Date(b.date || b.createdAt).getTime() - new Date(a.date || a.createdAt).getTime())
        .slice(0, 10)
      
      return {
        type: 'list',
        data: { transactions: filtered, category },
        message: filtered.length > 0 
          ? `Here are your recent ${category ? category.replace('_', ' ') + ' ' : ''}expenses:`
          : `No ${category ? category.replace('_', ' ') + ' ' : ''}expenses found.`,
        visualization: 'list'
      }
    }
  },
  
  // Comparison queries
  {
    patterns: [
      /compare (.+?) (?:vs|versus|and|with) (.+?)/i,
      /(.+?) vs (.+?) spending/i,
    ],
    type: 'comparison',
    handler: (match, transactions) => {
      const cat1 = extractCategory(match[1]) || match[1]
      const cat2 = extractCategory(match[2]) || match[2]
      const dateRange = getDateRange(match[0])
      
      const filtered1 = filterTransactions(transactions, dateRange, cat1)
      const filtered2 = filterTransactions(transactions, dateRange, cat2)
      
      const total1 = calculateTotal(filtered1)
      const total2 = calculateTotal(filtered2)
      
      return {
        type: 'comparison',
        data: { 
          [cat1]: total1, 
          [cat2]: total2,
          difference: Math.abs(total1 - total2),
          higher: total1 > total2 ? cat1 : cat2
        },
        message: `${cat1}: ₹${total1.toLocaleString()} vs ${cat2}: ₹${total2.toLocaleString()}. You spend ${total1 > total2 ? 'more' : 'less'} on ${total1 > total2 ? cat1 : cat2}.`,
        visualization: 'chart'
      }
    }
  },
  
  // Top spending query
  {
    patterns: [
      /(?:where|what) (?:am i|do i) spend(?:ing)? (?:the )?most/i,
      /top (?:spending|expenses?) categories/i,
      /biggest expenses?/i,
    ],
    type: 'summary',
    handler: (match, transactions) => {
      const dateRange = getDateRange(match[0])
      const filtered = filterTransactions(transactions, dateRange, null)
      const byCategory = groupByCategory(filtered)
      
      const sorted = Object.entries(byCategory)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5)
      
      const topCategory = sorted[0]
      
      return {
        type: 'summary',
        data: { breakdown: sorted },
        message: topCategory 
          ? `Your biggest expense category is ${topCategory[0].replace('_', ' ')} at ₹${topCategory[1].toLocaleString()}.`
          : 'No expenses found to analyze.',
        visualization: 'chart'
      }
    }
  },
  
  // Budget setting
  {
    patterns: [
      /set (?:my )?(.+?) (?:budget|limit) (?:to|at|as) (?:rs\.?|₹)?(\d+)/i,
      /(?:budget|limit) (.+?) (?:to|at) (?:rs\.?|₹)?(\d+)/i,
    ],
    type: 'action',
    handler: (match, _transactions) => {
      const category = extractCategory(match[1]) || match[1]
      const amount = parseInt(match[2])
      
      return {
        type: 'action',
        data: { action: 'set_budget', category, amount },
        message: `I'll set your ${category} budget to ₹${amount.toLocaleString()}. Would you like me to save this?`,
        visualization: 'none'
      }
    }
  },
]

// Main query processor
export function processQuery(query: string, transactions: any[]): QueryResult {
  const normalizedQuery = query.trim().toLowerCase()
  
  // Try each pattern
  for (const qp of QUERY_PATTERNS) {
    for (const pattern of qp.patterns) {
      const match = normalizedQuery.match(pattern)
      if (match) {
        return qp.handler(match, transactions)
      }
    }
  }
  
  // Default: try to give a general summary
  const dateRange = getDateRange(normalizedQuery)
  const filtered = filterTransactions(transactions, dateRange, null)
  const total = calculateTotal(filtered)
  const byCategory = groupByCategory(filtered)
  
  const topCategories = Object.entries(byCategory)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3)
    .map(([cat, amt]) => `${cat}: ₹${amt.toLocaleString()}`)
    .join(', ')
  
  return {
    type: 'summary',
    data: { total, breakdown: byCategory },
    message: filtered.length > 0
      ? `This month you've spent ₹${total.toLocaleString()} across ${filtered.length} transactions. Top categories: ${topCategories || 'N/A'}.`
      : "I couldn't find specific data for that query. Try asking 'How much did I spend this month?' or 'Show my food expenses'.",
    visualization: 'card'
  }
}

// Generate weekly summary
export function generateWeeklySummary(transactions: any[]): string {
  const now = new Date()
  const weekStart = new Date(now)
  weekStart.setDate(weekStart.getDate() - 7)
  
  const weeklyTransactions = transactions.filter(tx => {
    const txDate = new Date(tx.date || tx.createdAt)
    const isExpense = tx.type === 'expense' || !tx.type
    return txDate >= weekStart && txDate <= now && isExpense
  })
  
  const total = calculateTotal(weeklyTransactions)
  const byCategory = groupByCategory(weeklyTransactions)
  
  const topCategory = Object.entries(byCategory)
    .sort(([, a], [, b]) => b - a)[0]
  
  const avgDaily = total / 7
  
  let summary = `📊 **Your Week in Review**\n\n`
  summary += `💰 Total spent: ₹${total.toLocaleString()}\n`
  summary += `📅 Daily average: ₹${avgDaily.toFixed(0)}\n`
  
  if (topCategory) {
    summary += `🎯 Biggest category: ${topCategory[0].replace('_', ' ')} (₹${topCategory[1].toLocaleString()})\n`
    
    // Add insight
    const categoryPercent = (topCategory[1] / total * 100).toFixed(0)
    if (parseInt(categoryPercent) > 40) {
      summary += `\n💡 **Insight:** ${topCategory[0].replace('_', ' ')} is ${categoryPercent}% of your spending. Consider setting a limit!`
    }
  }
  
  return summary
}
