// Quest Generator for QuestWealth
// Automatically generates personalized quests based on user persona and spending patterns

import type { UserPersona } from '@/lib/models'

export interface GeneratedQuest {
  title: string
  description: string
  type: 'daily' | 'weekly' | 'epic'
  difficulty: 'easy' | 'medium' | 'hard' | 'legendary'
  reward: { gold: number; experience: number }
  targetCategory?: string
  targetAmount?: number
  targetAction?: 'avoid' | 'limit' | 'track' | 'save' | 'complete'
  streakRequired?: number
}

// Daily quest templates
const DAILY_QUEST_TEMPLATES: GeneratedQuest[] = [
  {
    title: "Track All Expenses",
    description: "Log every expense you make today",
    type: "daily",
    difficulty: "easy",
    reward: { gold: 50, experience: 25 },
    targetAction: "track"
  },
  {
    title: "No-Impulse Day",
    description: "Avoid any impulse purchases for 24 hours",
    type: "daily",
    difficulty: "medium",
    reward: { gold: 100, experience: 50 },
    targetAction: "avoid"
  },
  {
    title: "Cook at Home",
    description: "Prepare at least 2 meals at home today",
    type: "daily",
    difficulty: "easy",
    reward: { gold: 75, experience: 35 },
    targetCategory: "food_delivery",
    targetAction: "avoid"
  },
  {
    title: "Morning Coffee Quest",
    description: "Make coffee at home instead of buying",
    type: "daily",
    difficulty: "easy",
    reward: { gold: 30, experience: 15 },
    targetCategory: "coffee",
    targetAction: "avoid"
  },
  {
    title: "Transport Warrior",
    description: "Use public transport or walk instead of cab",
    type: "daily",
    difficulty: "medium",
    reward: { gold: 60, experience: 30 },
    targetCategory: "transport",
    targetAction: "limit"
  },
  {
    title: "Expense Reflection",
    description: "Review yesterday's expenses and categorize them",
    type: "daily",
    difficulty: "easy",
    reward: { gold: 40, experience: 20 },
    targetAction: "complete"
  }
]

// Weekly challenge templates
const WEEKLY_QUEST_TEMPLATES: GeneratedQuest[] = [
  {
    title: "No-Zomato Weekend",
    description: "Avoid food delivery apps for the entire weekend",
    type: "weekly",
    difficulty: "medium",
    reward: { gold: 200, experience: 100 },
    targetCategory: "food_delivery",
    targetAction: "avoid"
  },
  {
    title: "Under-₹2000 Party Night",
    description: "Plan a fun outing without spending more than ₹2,000",
    type: "weekly",
    difficulty: "medium",
    reward: { gold: 150, experience: 75 },
    targetAmount: 2000,
    targetAction: "limit"
  },
  {
    title: "Subscription Audit",
    description: "Review all subscriptions and cancel at least one unused service",
    type: "weekly",
    difficulty: "hard",
    reward: { gold: 300, experience: 150 },
    targetCategory: "subscriptions",
    targetAction: "complete"
  },
  {
    title: "7-Day Streak",
    description: "Log expenses every day for 7 consecutive days",
    type: "weekly",
    difficulty: "medium",
    reward: { gold: 250, experience: 125 },
    streakRequired: 7,
    targetAction: "track"
  },
  {
    title: "Coffee Shop Limit",
    description: "Limit coffee shop visits to 3 times this week",
    type: "weekly",
    difficulty: "medium",
    reward: { gold: 175, experience: 85 },
    targetCategory: "coffee",
    targetAmount: 3,
    targetAction: "limit"
  },
  {
    title: "Groceries Only Week",
    description: "Cook all meals at home this week - no eating out",
    type: "weekly",
    difficulty: "hard",
    reward: { gold: 350, experience: 175 },
    targetCategory: "dining",
    targetAction: "avoid"
  },
  {
    title: "Emergency Fund Deposit",
    description: "Transfer at least ₹1,000 to savings this week",
    type: "weekly",
    difficulty: "medium",
    reward: { gold: 200, experience: 100 },
    targetAmount: 1000,
    targetAction: "save"
  }
]

// Epic campaign templates (90-day)
const EPIC_QUEST_TEMPLATES: GeneratedQuest[] = [
  {
    title: "Path to Debt-Free Citadel",
    description: "Make consistent payments above minimum for 90 days",
    type: "epic",
    difficulty: "legendary",
    reward: { gold: 5000, experience: 2500 },
    targetAction: "complete"
  },
  {
    title: "Emergency Fund Fortress",
    description: "Build a ₹50,000 emergency fund over 90 days",
    type: "epic",
    difficulty: "legendary",
    reward: { gold: 7500, experience: 3750 },
    targetAmount: 50000,
    targetAction: "save"
  },
  {
    title: "Savings Rate Ascension",
    description: "Maintain 30% savings rate for 3 consecutive months",
    type: "epic",
    difficulty: "hard",
    reward: { gold: 4000, experience: 2000 },
    targetAction: "complete"
  },
  {
    title: "The Great Subscription Purge",
    description: "Reduce monthly subscriptions by 50% and maintain for 90 days",
    type: "epic",
    difficulty: "hard",
    reward: { gold: 3000, experience: 1500 },
    targetCategory: "subscriptions",
    targetAction: "limit"
  }
]

// Persona-specific quest weights
const PERSONA_QUEST_PREFERENCES: Record<UserPersona, { dailyFocus: string[]; weeklyFocus: string[]; epicFocus: string[] }> = {
  salaried_starter: {
    dailyFocus: ['Track All Expenses', 'No-Impulse Day', 'Cook at Home', 'Morning Coffee Quest'],
    weeklyFocus: ['No-Zomato Weekend', 'Under-₹2000 Party Night', '7-Day Streak', 'Coffee Shop Limit'],
    epicFocus: ['Emergency Fund Fortress', 'Savings Rate Ascension']
  },
  family_manager: {
    dailyFocus: ['Track All Expenses', 'Cook at Home', 'Expense Reflection'],
    weeklyFocus: ['Groceries Only Week', 'Emergency Fund Deposit', 'Subscription Audit'],
    epicFocus: ['Emergency Fund Fortress', 'The Great Subscription Purge']
  },
  debt_optimizer: {
    dailyFocus: ['No-Impulse Day', 'Track All Expenses', 'Transport Warrior'],
    weeklyFocus: ['Subscription Audit', 'Groceries Only Week', '7-Day Streak'],
    epicFocus: ['Path to Debt-Free Citadel', 'The Great Subscription Purge']
  },
  power_user: {
    dailyFocus: ['Track All Expenses', 'Expense Reflection', 'No-Impulse Day'],
    weeklyFocus: ['Subscription Audit', 'Emergency Fund Deposit', '7-Day Streak'],
    epicFocus: ['Savings Rate Ascension', 'Emergency Fund Fortress']
  }
}

// Generate quests for a user based on their persona
export function generateQuestsForPersona(persona: UserPersona): {
  daily: GeneratedQuest[]
  weekly: GeneratedQuest[]
  epic: GeneratedQuest[]
} {
  const preferences = PERSONA_QUEST_PREFERENCES[persona]
  
  // Get preferred daily quests
  const dailyQuests = DAILY_QUEST_TEMPLATES.filter(q => 
    preferences.dailyFocus.includes(q.title)
  ).slice(0, 3) // Max 3 daily quests
  
  // Get preferred weekly quests
  const weeklyQuests = WEEKLY_QUEST_TEMPLATES.filter(q =>
    preferences.weeklyFocus.includes(q.title)
  ).slice(0, 2) // Max 2 weekly quests active
  
  // Get preferred epic quests
  const epicQuests = EPIC_QUEST_TEMPLATES.filter(q =>
    preferences.epicFocus.includes(q.title)
  ).slice(0, 1) // Max 1 epic quest active
  
  return {
    daily: dailyQuests,
    weekly: weeklyQuests,
    epic: epicQuests
  }
}

// Get random quests (for variety)
export function getRandomDailyQuests(count: number = 2): GeneratedQuest[] {
  const shuffled = [...DAILY_QUEST_TEMPLATES].sort(() => 0.5 - Math.random())
  return shuffled.slice(0, count)
}

export function getRandomWeeklyQuests(count: number = 1): GeneratedQuest[] {
  const shuffled = [...WEEKLY_QUEST_TEMPLATES].sort(() => 0.5 - Math.random())
  return shuffled.slice(0, count)
}

// Get all quest templates
export function getAllQuestTemplates() {
  return {
    daily: DAILY_QUEST_TEMPLATES,
    weekly: WEEKLY_QUEST_TEMPLATES,
    epic: EPIC_QUEST_TEMPLATES
  }
}

// Calculate quest difficulty color
export function getQuestDifficultyColor(difficulty: GeneratedQuest['difficulty']): string {
  const colors = {
    easy: 'bg-green-500',
    medium: 'bg-blue-500',
    hard: 'bg-purple-500',
    legendary: 'bg-amber-500'
  }
  return colors[difficulty]
}

// Get quest type icon
export function getQuestTypeIcon(type: GeneratedQuest['type']): string {
  const icons = {
    daily: '📋',
    weekly: '📅',
    epic: '⚔️'
  }
  return icons[type]
}
