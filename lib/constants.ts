export const QUEST_TYPES = ["daily", "weekly", "epic"] as const
export const QUEST_STATUSES = ["active", "completed", "failed"] as const
export const TRANSACTION_TYPES = ["expense", "income"] as const
export const AVATAR_CLASSES = ["warrior", "rogue", "mage", "ranger"] as const
export const BATTLE_STATUSES = ["active", "defeated", "failed"] as const

export const CATEGORY_COLORS: Record<string, string> = {
  Health: "#10b981",
  Knowledge: "#3b82f6",
  Exploration: "#f59e0b",
  Comfort: "#ec4899",
  Legacy: "#8b5cf6",
  Food: "#10b981",
  Transport: "#f59e0b",
  Entertainment: "#ec4899",
  Utilities: "#3b82f6",
  Other: "#6b7280",
}

export const QUEST_REWARDS = {
  daily: { gold: 50, experience: 10 },
  weekly: { gold: 250, experience: 50 },
  epic: { gold: 1000, experience: 200 },
}

export const BOSS_NAMES = [
  "Impulse Purchase Golem",
  "Subscription Hydra",
  "Inflation Dragon",
  "Lifestyle Creep Basilisk",
  "Tax Avoidance Phoenix",
]
