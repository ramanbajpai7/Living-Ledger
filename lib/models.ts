import type { ObjectId } from "mongodb"

export type UserPersona = 'salaried_starter' | 'family_manager' | 'debt_optimizer' | 'power_user'
export type UserArchetype = 'explorer' | 'guardian' | 'alchemist' | 'philomath'
export type AdventureImpact = 'health' | 'knowledge' | 'exploration' | 'comfort' | 'legacy'

export interface UserSkills {
  investmentLore: number
  negotiationArts: number
  taxWizardry: number
  entrepreneurialCraft: number
}

export interface UserSettings {
  preferredChallenges: string[]
  notificationsEnabled: boolean
  privacyMode: boolean
}

export interface User {
  _id?: ObjectId
  email: string
  username: string
  level: number
  experience: number
  gold: number
  health: number
  maxHealth: number
  avatarClass: string
  // New persona fields
  persona: UserPersona
  archetype: UserArchetype
  monthlyIncome?: number
  primaryGoals: string[]
  streakDays: number
  lastActivityDate: Date
  skills: UserSkills
  titles: string[]
  settings: UserSettings
  createdAt: Date
  updatedAt: Date
}

export interface Transaction {
  _id?: ObjectId
  userId: string
  amount: number
  category: string
  description: string
  merchant: string
  type: "expense" | "income"
  // Living Ledger narrative fields
  narrative?: string
  adventureImpact?: AdventureImpact
  merchantNickname?: string
  emotionalContext?: 'need' | 'want' | 'impulse' | 'planned'
  questContribution?: string
  createdAt: Date
  updatedAt: Date
}

export interface Quest {
  _id?: ObjectId
  userId: string
  title: string
  description: string
  type: "daily" | "weekly" | "epic"
  status: "active" | "completed" | "failed"
  reward: {
    gold: number
    experience: number
  }
  dueDate: Date
  createdAt: Date
  completedAt?: Date
}

export interface BossBattle {
  _id?: ObjectId
  userId: string
  bossName: string
  bossType?: string
  health: number
  maxHealth: number
  status: "active" | "defeated" | "failed"
  potions: number
  createdAt: Date
  completedAt?: Date
}

export interface Guild {
  _id?: ObjectId
  name: string
  description: string
  leader: string
  members: string[]
  goal: string
  totalSavings: number
  createdAt: Date
}

export interface OracleMessage {
  _id?: ObjectId
  userId: string
  content: string
  isUser: boolean
  timestamp: Date
}
