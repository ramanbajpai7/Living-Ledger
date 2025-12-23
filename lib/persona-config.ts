// Persona configuration for QuestWealth
// Defines feature flags, default quests, and UI density per user persona

import type { UserPersona, UserArchetype } from './models'

export interface PersonaConfig {
  focusFeatures: string[]
  defaultQuests: string[]
  hiddenFeatures: string[]
  uiDensity: 'simple' | 'detailed' | 'focused' | 'dense'
  welcomeMessage: string
  primaryColor: string
}

export interface ArchetypeConfig {
  name: string
  icon: string
  description: string
  traits: string[]
  bonusSkill: string
}

export const PERSONA_CONFIG: Record<UserPersona, PersonaConfig> = {
  salaried_starter: {
    focusFeatures: ['streaks', 'quick_wins', 'simple_ui', 'daily_quests'],
    defaultQuests: ['daily_tracking', 'no_impulse', 'cook_at_home'],
    hiddenFeatures: ['advanced_analytics', 'tax_wizardry'],
    uiDensity: 'simple',
    welcomeMessage: "Welcome, Young Adventurer! Let's turn your spending into an epic journey.",
    primaryColor: '#8b5cf6' // violet
  },
  family_manager: {
    focusFeatures: ['squad_accounts', 'shared_goals', 'expense_attribution', 'budget_tracking'],
    defaultQuests: ['family_budget', 'shared_savings', 'monthly_review'],
    hiddenFeatures: [],
    uiDensity: 'detailed',
    welcomeMessage: "Welcome, Guardian of the Realm! Your family's financial fortress awaits.",
    primaryColor: '#3b82f6' // blue
  },
  debt_optimizer: {
    focusFeatures: ['boss_battles', 'interest_tracking', 'recovery_narrative', 'debt_hp'],
    defaultQuests: ['debt_payoff', 'interest_defeat', 'minimum_plus'],
    hiddenFeatures: ['investment_lore'],
    uiDensity: 'focused',
    welcomeMessage: "Welcome, Debt Slayer! Your journey to freedom begins now.",
    primaryColor: '#ef4444' // red
  },
  power_user: {
    focusFeatures: ['analytics', 'leaderboards', 'pro_quests', 'meta_stats', 'skill_trees'],
    defaultQuests: ['savings_rate_40', 'investment_optimization', 'tax_optimization'],
    hiddenFeatures: [],
    uiDensity: 'dense',
    welcomeMessage: "Welcome, Master of Coin! Prepare to optimize your financial empire.",
    primaryColor: '#10b981' // emerald
  }
}

export const ARCHETYPE_CONFIG: Record<UserArchetype, ArchetypeConfig> = {
  explorer: {
    name: 'The Explorer',
    icon: '🗺️',
    description: 'Values experiences over possessions. Seeks adventure and memories.',
    traits: ['Travel enthusiast', 'Experience collector', 'Story seeker'],
    bonusSkill: 'negotiationArts'
  },
  guardian: {
    name: 'The Guardian',
    icon: '🛡️',
    description: 'Protector of the realm. Focused on security and stability.',
    traits: ['Risk-averse', 'Emergency prepared', 'Family focused'],
    bonusSkill: 'taxWizardry'
  },
  alchemist: {
    name: 'The Alchemist',
    icon: '⚗️',
    description: 'Transforms gold into greater treasures. Master of investments.',
    traits: ['Growth mindset', 'Compound interest believer', 'Long-term thinker'],
    bonusSkill: 'investmentLore'
  },
  philomath: {
    name: 'The Philomath',
    icon: '📚',
    description: 'Eternal learner. Knowledge is the greatest treasure.',
    traits: ['Skill investor', 'Course collector', 'Book enthusiast'],
    bonusSkill: 'entrepreneurialCraft'
  }
}

// Persona detection quiz questions
export const PERSONA_QUIZ_QUESTIONS = [
  {
    id: 'age_range',
    question: "What's your age range?",
    options: [
      { value: '18-24', label: '18-24 years', personas: ['salaried_starter'] },
      { value: '25-30', label: '25-30 years', personas: ['salaried_starter', 'debt_optimizer'] },
      { value: '31-40', label: '31-40 years', personas: ['family_manager', 'power_user'] },
      { value: '40+', label: '40+ years', personas: ['family_manager', 'power_user'] }
    ]
  },
  {
    id: 'financial_challenge',
    question: "What's your biggest financial challenge?",
    options: [
      { value: 'month_end', label: "Running out of money before month-end", personas: ['salaried_starter'] },
      { value: 'family_budget', label: "Managing family/shared expenses", personas: ['family_manager'] },
      { value: 'debt_pressure', label: "Paying off debt (loans, credit cards)", personas: ['debt_optimizer'] },
      { value: 'optimization', label: "Maximizing savings & investments", personas: ['power_user'] }
    ]
  },
  {
    id: 'bank_feeling',
    question: "How do you feel when checking your bank balance?",
    options: [
      { value: 'anxious', label: "Anxious - I avoid looking", personas: ['salaried_starter', 'debt_optimizer'] },
      { value: 'stressed', label: "Stressed - Too many things to track", personas: ['family_manager'] },
      { value: 'curious', label: "Curious - I love analyzing numbers", personas: ['power_user'] },
      { value: 'neutral', label: "Neutral - It's just information", personas: ['power_user', 'family_manager'] }
    ]
  },
  {
    id: 'finance_style',
    question: "How do you manage finances?",
    options: [
      { value: 'solo_casual', label: "Solo, pretty casually", personas: ['salaried_starter'] },
      { value: 'solo_serious', label: "Solo, with spreadsheets/apps", personas: ['power_user'] },
      { value: 'with_partner', label: "With partner/family", personas: ['family_manager'] },
      { value: 'struggling', label: "Trying to get back on track", personas: ['debt_optimizer'] }
    ]
  }
]

// Default user settings
export const DEFAULT_USER_SETTINGS = {
  preferredChallenges: [],
  notificationsEnabled: true,
  privacyMode: false
}

export const DEFAULT_USER_SKILLS = {
  investmentLore: 0,
  negotiationArts: 0,
  taxWizardry: 0,
  entrepreneurialCraft: 0
}

// Primary goals per persona
export const PERSONA_DEFAULT_GOALS: Record<UserPersona, string[]> = {
  salaried_starter: ['Stop running out of money', 'Build emergency fund', 'Track spending'],
  family_manager: ['Keep household in budget', 'Plan for family goals', 'Build emergency fund'],
  debt_optimizer: ['Pay off high-interest debt', 'Avoid late fees', 'Improve credit health'],
  power_user: ['Optimize spend vs value', 'Maximize savings rate', 'Grow investments']
}
