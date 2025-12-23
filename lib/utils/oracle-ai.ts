// Oracle AI Engine
// Provides personalized financial guidance and pattern detection

import type { UserPersona, AdventureImpact } from '@/lib/models'

export interface FinancialInsight {
  type: 'warning' | 'opportunity' | 'achievement' | 'tip' | 'pattern'
  title: string
  message: string
  priority: 'low' | 'medium' | 'high' | 'urgent'
  actionable: boolean
  action?: string
  icon: string
}

export interface SpendingPattern {
  category: string
  trend: 'increasing' | 'decreasing' | 'stable'
  percentChange: number
  avgSpend: number
  anomalies: string[]
}

export interface WisdomLesson {
  id: string
  title: string
  description: string
  content: string
  level: number
  category: 'basics' | 'investing' | 'debt' | 'tax' | 'psychology'
  icon: string
  unlocked: boolean
}

// Wisdom Archive lessons
export const WISDOM_ARCHIVE: WisdomLesson[] = [
  {
    id: 'compound_interest',
    title: 'The Magic of Compound Interest',
    description: 'How small amounts grow into fortunes',
    content: `Compound interest is often called the "eighth wonder of the world." When you earn interest on your interest, your money grows exponentially.

Example: ₹10,000 invested at 12% annual returns:
- Year 5: ₹17,623
- Year 10: ₹31,058
- Year 20: ₹96,462
- Year 30: ₹2,99,599

The key is starting early. A 25-year-old investing ₹5,000/month until 60 will have more than a 35-year-old investing ₹10,000/month until 60.`,
    level: 1,
    category: 'basics',
    icon: '📈',
    unlocked: true
  },
  {
    id: 'emergency_fund',
    title: 'Building Your Emergency Fund',
    description: '6 months of expenses = peace of mind',
    content: `An emergency fund is your financial safety net. It prevents you from going into debt when unexpected expenses arise.

Target: 3-6 months of essential expenses

Where to keep it:
- High-yield savings account (4-6% interest)
- Liquid mutual funds
- Fixed deposits (with premature withdrawal option)

When to use it:
✓ Job loss
✓ Medical emergency
✓ Major car/home repair
✗ Vacation (that's not an emergency!)
✗ Sale shopping (tempting, but no)`,
    level: 3,
    category: 'basics',
    icon: '🛡️',
    unlocked: true
  },
  {
    id: 'debt_snowball',
    title: 'Debt Snowball vs Avalanche',
    description: 'Two strategies to crush your debt',
    content: `Two proven methods to pay off debt:

**Snowball Method** (Motivation First)
Pay off smallest debts first, regardless of interest rate.
+ Quick wins boost motivation
+ Psychological momentum
- May pay more interest overall

**Avalanche Method** (Math First)
Pay off highest interest rate debts first.
+ Saves the most money
+ Mathematically optimal
- Slower initial progress

Both work! Choose based on your personality.`,
    level: 5,
    category: 'debt',
    icon: '⚔️',
    unlocked: false
  },
  {
    id: 'behavioral_biases',
    title: 'Your Brain vs Your Money',
    description: 'Common biases that hurt your wallet',
    content: `Your brain has quirks that can hurt your finances:

**Loss Aversion**: Losses hurt 2x more than equivalent gains feel good
→ Don't panic-sell investments during dips

**Present Bias**: Valuing ₹100 today over ₹150 in a year
→ Automate savings before you can spend

**Anchoring**: Getting stuck on irrelevant numbers
→ Ignore original prices, evaluate current value

**Social Proof**: Spending to match peers
→ Compare yourself to your past self, not others

**Mental Accounting**: Treating money differently based on source
→ All money is the same, optimize holistically`,
    level: 8,
    category: 'psychology',
    icon: '🧠',
    unlocked: false
  },
  {
    id: 'tax_80c',
    title: 'Mastering Section 80C',
    description: 'Save up to ₹46,800 in taxes',
    content: `Section 80C allows ₹1.5 lakh deduction from taxable income.

Best 80C investments:
1. **ELSS Mutual Funds** - 3 year lock-in, high returns
2. **PPF** - 15 year lock-in, safe, tax-free returns
3. **EPF** - Automatic if salaried
4. **Life Insurance Premium** - Only term insurance needed
5. **Home Loan Principal** - If you have a loan

Also 80C eligible:
- Children's tuition fees
- 5-year tax-saving FD
- NSC, SCSS
- Sukanya Samriddhi (for girl child)

Tax saved at 30% bracket: ₹1,50,000 × 31.2% = ₹46,800`,
    level: 10,
    category: 'tax',
    icon: '🧙',
    unlocked: false
  },
  {
    id: 'asset_allocation',
    title: 'Asset Allocation Basics',
    description: 'Balancing risk and reward',
    content: `Asset allocation = How you divide money between asset classes

**Equity (Stocks/MFs)**: High risk, high return (12-15% long term)
**Debt (Bonds/FDs)**: Low risk, moderate return (6-8%)
**Gold**: Hedge against uncertainty (8-10%)
**Real Estate**: Low liquidity, moderate returns

Rule of thumb: 100 - Age = Equity %
Age 25 → 75% equity, 25% debt
Age 40 → 60% equity, 40% debt

Rebalance annually to maintain your target allocation.`,
    level: 12,
    category: 'investing',
    icon: '📊',
    unlocked: false
  }
]

// Generate proactive insights based on user data
export function generateInsights(
  transactions: any[],
  user: any,
  persona: UserPersona
): FinancialInsight[] {
  const insights: FinancialInsight[] = []

  // Calculate spending by category
  const categorySpend: Record<string, number> = {}
  transactions.forEach(tx => {
    if (tx.type === 'expense') {
      categorySpend[tx.category] = (categorySpend[tx.category] || 0) + tx.amount
    }
  })

  const totalSpend = Object.values(categorySpend).reduce((a, b) => a + b, 0)

  // Budget warnings
  const entertainmentPercent = (categorySpend['entertainment'] || 0) / totalSpend * 100
  if (entertainmentPercent > 20) {
    insights.push({
      type: 'warning',
      title: 'Higher Entertainment Spending',
      message: `Entertainment is ${entertainmentPercent.toFixed(0)}% of your spending. Consider setting a limit.`,
      priority: 'medium',
      actionable: true,
      action: 'Set entertainment budget',
      icon: '⚠️'
    })
  }

  // Food delivery alert (common for salaried_starter)
  const foodDeliverySpend = categorySpend['food_delivery'] || 0
  if (foodDeliverySpend > 5000 && persona === 'salaried_starter') {
    insights.push({
      type: 'tip',
      title: 'Food Delivery Challenge',
      message: `You've spent ₹${foodDeliverySpend.toLocaleString()} on food delivery. Try the "No-Zomato Weekend" challenge!`,
      priority: 'medium',
      actionable: true,
      action: 'Start challenge',
      icon: '🍕'
    })
  }

  // Streak encouragement
  if (user?.streakDays > 0 && user.streakDays % 7 === 0) {
    insights.push({
      type: 'achievement',
      title: `${user.streakDays}-Day Streak!`,
      message: `Amazing consistency! You've logged expenses for ${user.streakDays} days straight.`,
      priority: 'low',
      actionable: false,
      icon: '🔥'
    })
  }

  // Savings rate analysis
  const income = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
  if (income > 0) {
    const savingsRate = ((income - totalSpend) / income) * 100
    if (savingsRate > 30) {
      insights.push({
        type: 'achievement',
        title: 'Excellent Savings Rate',
        message: `You're saving ${savingsRate.toFixed(0)}% of your income. Financial Master status incoming!`,
        priority: 'low',
        actionable: false,
        icon: '💎'
      })
    } else if (savingsRate < 10 && persona !== 'debt_optimizer') {
      insights.push({
        type: 'warning',
        title: 'Low Savings Rate',
        message: `Your savings rate is ${savingsRate.toFixed(0)}%. Aim for at least 20% to build wealth.`,
        priority: 'high',
        actionable: true,
        action: 'Review expenses',
        icon: '📉'
      })
    }
  }

  // Opportunity insights
  if (categorySpend['subscriptions'] > 2000) {
    insights.push({
      type: 'opportunity',
      title: 'Subscription Review',
      message: `You spend ₹${categorySpend['subscriptions'].toLocaleString()}/month on subscriptions. Time for an audit?`,
      priority: 'medium',
      actionable: true,
      action: 'Start subscription audit',
      icon: '✂️'
    })
  }

  return insights.slice(0, 5) // Return top 5 insights
}

// Generate Oracle response based on user query
export function generateOracleResponse(query: string, context: any): string {
  const lowerQuery = query.toLowerCase()

  // Pattern matching for common questions
  if (lowerQuery.includes('save') || lowerQuery.includes('saving')) {
    return `The path to wealth begins with consistent saving, young adventurer. 

Based on your spending patterns, I see opportunities in:
1. 🍕 Food delivery: Consider cooking more at home
2. ☕ Coffee shops: Brew your morning elixir at home
3. 🛒 Shopping: Use the 24-hour rule for purchases

Start with small wins. Even ₹500/week compounds to ₹26,000/year!`
  }

  if (lowerQuery.includes('invest') || lowerQuery.includes('investment')) {
    return `Ah, you seek the wisdom of investment! 

For your journey level, I recommend:
1. 📊 Start with index funds (Nifty 50, Sensex ETFs)
2. 💰 Use SIPs for rupee cost averaging
3. 📈 Don't try to time the market

Remember: Time in market beats timing the market. The best time to start was yesterday, the second best is today.`
  }

  if (lowerQuery.includes('debt') || lowerQuery.includes('loan') || lowerQuery.includes('emi')) {
    return `I sense the weight of debt upon your shoulders.

Here's your battle strategy:
1. ⚔️ List all debts by interest rate
2. 🎯 Pay minimums on all, extra on highest rate
3. 💪 Consider the snowball method for motivation

Every extra payment is a blow to the Interest Overlord. Stay strong, warrior!`
  }

  if (lowerQuery.includes('tax') || lowerQuery.includes('80c')) {
    return `The tax wizards have many secrets to share!

For Section 80C (₹1.5L deduction):
1. 🎯 ELSS funds - best returns, 3-year lock
2. 🏦 PPF - safe, 15-year, tax-free
3. 💼 EPF - automatic for salaried

Also explore: 80D (health insurance), 80CCD (NPS extra ₹50K).

Shall I guide you through the tax optimization spell?`
  }

  // Default response
  return `Interesting question, adventurer! While I ponder the ancient ledgers, let me share some wisdom:

Your financial journey is unique. Focus on:
• 📊 Tracking every expense (knowledge is power)
• 🎯 Setting clear goals (direction matters)
• 🔥 Building consistency (small steps, big results)

What specific aspect of your finances shall we explore today?`
}

// Get unlocked wisdom lessons based on level
export function getUnlockedLessons(level: number): WisdomLesson[] {
  return WISDOM_ARCHIVE.map(lesson => ({
    ...lesson,
    unlocked: lesson.level <= level
  }))
}

// Detect spending patterns
export function detectPatterns(transactions: any[]): SpendingPattern[] {
  const patterns: SpendingPattern[] = []
  
  // Group by category and analyze
  const byCategory: Record<string, number[]> = {}
  transactions.forEach(tx => {
    if (tx.type === 'expense') {
      if (!byCategory[tx.category]) byCategory[tx.category] = []
      byCategory[tx.category].push(tx.amount)
    }
  })

  Object.entries(byCategory).forEach(([category, amounts]) => {
    if (amounts.length < 3) return

    const avg = amounts.reduce((a, b) => a + b, 0) / amounts.length
    const recent = amounts.slice(-3).reduce((a, b) => a + b, 0) / 3
    const trend = recent > avg * 1.1 ? 'increasing' : recent < avg * 0.9 ? 'decreasing' : 'stable'
    const percentChange = ((recent - avg) / avg) * 100

    patterns.push({
      category,
      trend,
      percentChange,
      avgSpend: avg,
      anomalies: amounts.filter(a => a > avg * 2).length > 0 ? ['Large transaction detected'] : []
    })
  })

  return patterns
}
