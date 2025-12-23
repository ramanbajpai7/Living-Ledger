// Persona Feature Flags and Dashboard Configuration
// Controls which features are shown/hidden based on user persona

import type { UserPersona, UserArchetype } from '@/lib/models'

export interface PersonaFeatureFlags {
  // UI Complexity
  showAdvancedAnalytics: boolean
  showCompactView: boolean
  showDetailedBreakdowns: boolean
  
  // Gamification
  showStreakTracker: boolean
  showBossBattles: boolean
  showGuildFeatures: boolean
  showSkillTrees: boolean
  
  // Financial Features
  showDebtTools: boolean
  showFamilyGoals: boolean
  showInvestmentTools: boolean
  showBudgetWizard: boolean
  
  // Motivation Style
  motivationStyle: 'visual' | 'analytical' | 'competitive' | 'narrative'
  notificationFrequency: 'low' | 'medium' | 'high'
}

export interface PersonaDashboardConfig {
  primaryWidget: 'streak' | 'debt' | 'savings' | 'analytics'
  secondaryWidget: 'quests' | 'boss' | 'family' | 'investments'
  quickActions: string[]
  hiddenSections: string[]
  accentColor: string
}

// Feature flags by persona
export const PERSONA_FEATURE_FLAGS: Record<UserPersona, PersonaFeatureFlags> = {
  salaried_starter: {
    showAdvancedAnalytics: false,
    showCompactView: true,
    showDetailedBreakdowns: false,
    showStreakTracker: true,
    showBossBattles: true,
    showGuildFeatures: false,
    showSkillTrees: false,
    motivationStyle: 'visual',
    notificationFrequency: 'medium',
    showDebtTools: false,
    showFamilyGoals: false,
    showInvestmentTools: false,
    showBudgetWizard: true
  },
  family_manager: {
    showAdvancedAnalytics: true,
    showCompactView: false,
    showDetailedBreakdowns: true,
    showStreakTracker: true,
    showBossBattles: false,
    showGuildFeatures: true,
    showSkillTrees: false,
    motivationStyle: 'narrative',
    notificationFrequency: 'low',
    showDebtTools: false,
    showFamilyGoals: true,
    showInvestmentTools: true,
    showBudgetWizard: true
  },
  debt_optimizer: {
    showAdvancedAnalytics: true,
    showCompactView: false,
    showDetailedBreakdowns: true,
    showStreakTracker: true,
    showBossBattles: true,
    showGuildFeatures: false,
    showSkillTrees: true,
    motivationStyle: 'competitive',
    notificationFrequency: 'high',
    showDebtTools: true,
    showFamilyGoals: false,
    showInvestmentTools: false,
    showBudgetWizard: false
  },
  power_user: {
    showAdvancedAnalytics: true,
    showCompactView: false,
    showDetailedBreakdowns: true,
    showStreakTracker: true,
    showBossBattles: true,
    showGuildFeatures: true,
    showSkillTrees: true,
    motivationStyle: 'analytical',
    notificationFrequency: 'high',
    showDebtTools: true,
    showFamilyGoals: true,
    showInvestmentTools: true,
    showBudgetWizard: false
  }
}

// Dashboard configuration by persona
export const PERSONA_DASHBOARD_CONFIG: Record<UserPersona, PersonaDashboardConfig> = {
  salaried_starter: {
    primaryWidget: 'streak',
    secondaryWidget: 'quests',
    quickActions: ['add_expense', 'view_challenges', 'check_streak'],
    hiddenSections: ['investments', 'guild', 'skill_tree'],
    accentColor: 'violet'
  },
  family_manager: {
    primaryWidget: 'savings',
    secondaryWidget: 'family',
    quickActions: ['add_expense', 'family_goals', 'budget_check', 'add_member'],
    hiddenSections: ['boss_battles', 'skill_tree'],
    accentColor: 'emerald'
  },
  debt_optimizer: {
    primaryWidget: 'debt',
    secondaryWidget: 'boss',
    quickActions: ['log_payment', 'attack_debt', 'view_progress'],
    hiddenSections: ['family_goals', 'investments'],
    accentColor: 'red'
  },
  power_user: {
    primaryWidget: 'analytics',
    secondaryWidget: 'investments',
    quickActions: ['add_expense', 'view_analytics', 'manage_investments', 'guild_chat'],
    hiddenSections: [],
    accentColor: 'amber'
  }
}

// Archetype bonus descriptions
export const ARCHETYPE_BONUSES: Record<UserArchetype, { bonus: string; icon: string }> = {
  explorer: {
    bonus: '+10% XP from trying new categories',
    icon: '🗺️'
  },
  guardian: {
    bonus: '+15% Gold from staying under budget',
    icon: '🛡️'
  },
  alchemist: {
    bonus: '+20% rewards from investment quests',
    icon: '⚗️'
  },
  philomath: {
    bonus: '+25% XP from completing wisdom lessons',
    icon: '📚'
  }
}

// Get features for a persona
export function getPersonaFeatures(persona: UserPersona): PersonaFeatureFlags {
  return PERSONA_FEATURE_FLAGS[persona] || PERSONA_FEATURE_FLAGS.salaried_starter
}

// Get dashboard config for a persona
export function getDashboardConfig(persona: UserPersona): PersonaDashboardConfig {
  return PERSONA_DASHBOARD_CONFIG[persona] || PERSONA_DASHBOARD_CONFIG.salaried_starter
}

// Check if a feature is enabled for a persona
export function isFeatureEnabled(persona: UserPersona, feature: keyof PersonaFeatureFlags): boolean {
  const flags = getPersonaFeatures(persona)
  return !!flags[feature]
}

// Get sections to hide for a persona
export function getHiddenSections(persona: UserPersona): string[] {
  const config = getDashboardConfig(persona)
  return config.hiddenSections
}

// Get quick actions for a persona
export function getQuickActions(persona: UserPersona): string[] {
  const config = getDashboardConfig(persona)
  return config.quickActions
}

// Get persona-specific welcome message
export function getPersonaWelcome(persona: UserPersona, username: string): string {
  const messages: Record<UserPersona, string> = {
    salaried_starter: `Welcome back, ${username}! 🌟 Ready to build your streak and level up today?`,
    family_manager: `Hello, ${username}! 👨‍👩‍👧 Let's check how the family goals are progressing.`,
    debt_optimizer: `Welcome, ${username}! ⚔️ Your debt creature awaits battle. Let's deal some damage!`,
    power_user: `Greetings, ${username}! 📊 Your analytics dashboard has new insights waiting.`
  }
  return messages[persona] || messages.salaried_starter
}

// Get persona-specific tips
export const PERSONA_TIPS: Record<UserPersona, string[]> = {
  salaried_starter: [
    "💡 Start with small wins - track every coffee purchase",
    "🔥 Maintain your streak to unlock bonus rewards",
    "🎯 Focus on one challenge at a time",
    "📱 Enable reminders to stay on track"
  ],
  family_manager: [
    "👨‍👩‍👧 Invite family members to contribute to shared goals",
    "🎯 Set realistic milestones for big purchases",
    "📊 Review family spending weekly together",
    "🏆 Celebrate small wins with the whole squad"
  ],
  debt_optimizer: [
    "⚔️ Every extra payment deals damage to your debt beast",
    "🎯 Focus on highest interest debt first (avalanche)",
    "💪 Or smallest debt first for quick wins (snowball)",
    "🛡️ Build a small emergency fund while paying debt"
  ],
  power_user: [
    "📊 Check your analytics dashboard daily for insights",
    "💼 Optimize tax savings with 80C investments",
    "📈 Rebalance your portfolio quarterly",
    "🏆 Aim for 30%+ savings rate for FIRE"
  ]
}

// Get a random tip for persona
export function getRandomTip(persona: UserPersona): string {
  const tips = PERSONA_TIPS[persona] || PERSONA_TIPS.salaried_starter
  return tips[Math.floor(Math.random() * tips.length)]
}
