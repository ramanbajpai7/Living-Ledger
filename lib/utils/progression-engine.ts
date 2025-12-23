// Progression Engine for QuestWealth
// Handles leveling, milestones, titles, and skill progression

export interface LevelMilestone {
  level: number
  title: string
  description: string
  xpRequired: number
  rewards: {
    gold: number
    title?: string
    skillPoints?: number
  }
}

export interface SkillNode {
  id: string
  name: string
  description: string
  level: number
  maxLevel: number
  prerequisites: string[]
  benefits: string[]
  icon: string
}

export interface SkillTree {
  id: string
  name: string
  description: string
  icon: string
  color: string
  skills: SkillNode[]
}

// Level milestones with meaningful achievements
export const LEVEL_MILESTONES: LevelMilestone[] = [
  { level: 1, title: "Newcomer", description: "Your journey begins", xpRequired: 0, rewards: { gold: 500 } },
  { level: 5, title: "Apprentice Saver", description: "First steps to financial wisdom", xpRequired: 1000, rewards: { gold: 1000, skillPoints: 1 } },
  { level: 10, title: "Budget Guardian", description: "You've mastered basic budgeting", xpRequired: 3000, rewards: { gold: 2500, title: "Budget Guardian", skillPoints: 2 } },
  { level: 15, title: "Debt Slayer", description: "Conquered your first major debt", xpRequired: 6000, rewards: { gold: 5000, title: "Debt Slayer", skillPoints: 2 } },
  { level: 20, title: "Steady Saver", description: "3 months of consistent savings", xpRequired: 10000, rewards: { gold: 7500, title: "Steady Saver", skillPoints: 3 } },
  { level: 25, title: "Investment Initiate", description: "Started your investment journey", xpRequired: 15000, rewards: { gold: 10000, title: "Investment Initiate", skillPoints: 3 } },
  { level: 30, title: "Rainmaker", description: "20%+ savings rate for 6 months", xpRequired: 22000, rewards: { gold: 15000, title: "Rainmaker", skillPoints: 4 } },
  { level: 40, title: "Wealth Architect", description: "Built a solid financial foundation", xpRequired: 35000, rewards: { gold: 25000, title: "Wealth Architect", skillPoints: 5 } },
  { level: 50, title: "Financial Master", description: "True mastery of personal finance", xpRequired: 50000, rewards: { gold: 50000, title: "Financial Master", skillPoints: 10 } }
]

// Skill Trees with progression
export const SKILL_TREES: SkillTree[] = [
  {
    id: 'investment_lore',
    name: 'Investment Lore',
    description: 'Master the art of growing wealth',
    icon: '📈',
    color: 'from-emerald-600 to-emerald-800',
    skills: [
      {
        id: 'savings_basics',
        name: 'Savings Basics',
        description: 'Understand the power of saving',
        level: 0,
        maxLevel: 3,
        prerequisites: [],
        benefits: ['+5% Gold from quests per level', 'Unlock savings insights'],
        icon: '💰'
      },
      {
        id: 'compound_wisdom',
        name: 'Compound Wisdom',
        description: 'Learn the magic of compound interest',
        level: 0,
        maxLevel: 3,
        prerequisites: ['savings_basics'],
        benefits: ['Compound interest calculator', 'Future projection tools'],
        icon: '📊'
      },
      {
        id: 'mutual_funds',
        name: 'Mutual Fund Mastery',
        description: 'Navigate the world of mutual funds',
        level: 0,
        maxLevel: 5,
        prerequisites: ['compound_wisdom'],
        benefits: ['Fund comparison tools', 'SIP tracker', 'Performance alerts'],
        icon: '🏦'
      },
      {
        id: 'stock_analysis',
        name: 'Stock Analysis',
        description: 'Evaluate stocks like a pro',
        level: 0,
        maxLevel: 5,
        prerequisites: ['mutual_funds'],
        benefits: ['Stock screener access', 'Portfolio diversification tips'],
        icon: '📉'
      },
      {
        id: 'portfolio_mastery',
        name: 'Portfolio Mastery',
        description: 'Manage a balanced portfolio',
        level: 0,
        maxLevel: 3,
        prerequisites: ['stock_analysis'],
        benefits: ['Rebalancing alerts', 'Tax-loss harvesting tips', 'Asset allocation optimizer'],
        icon: '🎯'
      }
    ]
  },
  {
    id: 'negotiation_arts',
    name: 'Negotiation Arts',
    description: 'Get the best deals and save more',
    icon: '🤝',
    color: 'from-blue-600 to-blue-800',
    skills: [
      {
        id: 'price_awareness',
        name: 'Price Awareness',
        description: 'Know when you\'re getting a good deal',
        level: 0,
        maxLevel: 3,
        prerequisites: [],
        benefits: ['Price comparison alerts', 'Deal finder integration'],
        icon: '👁️'
      },
      {
        id: 'subscription_audit',
        name: 'Subscription Auditor',
        description: 'Master the art of canceling unused subscriptions',
        level: 0,
        maxLevel: 3,
        prerequisites: ['price_awareness'],
        benefits: ['Auto-detect unused subscriptions', 'Cancellation scripts'],
        icon: '✂️'
      },
      {
        id: 'bill_negotiation',
        name: 'Bill Negotiation',
        description: 'Reduce your regular bills',
        level: 0,
        maxLevel: 5,
        prerequisites: ['subscription_audit'],
        benefits: ['Negotiation scripts for utilities', 'Provider comparison'],
        icon: '📞'
      },
      {
        id: 'salary_mastery',
        name: 'Salary Negotiation',
        description: 'Command your worth',
        level: 0,
        maxLevel: 5,
        prerequisites: ['bill_negotiation'],
        benefits: ['Market salary data', 'Negotiation templates', 'Interview prep'],
        icon: '💼'
      }
    ]
  },
  {
    id: 'tax_wizardry',
    name: 'Tax Wizardry',
    description: 'Minimize taxes legally',
    icon: '🧙',
    color: 'from-purple-600 to-purple-800',
    skills: [
      {
        id: 'tax_basics',
        name: '80C Basics',
        description: 'Understand Section 80C deductions',
        level: 0,
        maxLevel: 3,
        prerequisites: [],
        benefits: ['80C investment tracker', 'Limit alerts'],
        icon: '📋'
      },
      {
        id: 'hra_magic',
        name: 'HRA Magic',
        description: 'Maximize your HRA benefits',
        level: 0,
        maxLevel: 3,
        prerequisites: ['tax_basics'],
        benefits: ['HRA calculator', 'Rent receipt generator'],
        icon: '🏠'
      },
      {
        id: 'nps_mastery',
        name: 'NPS Mastery',
        description: 'Additional 50K deduction under 80CCD',
        level: 0,
        maxLevel: 3,
        prerequisites: ['tax_basics'],
        benefits: ['NPS contribution tracker', 'Retirement projections'],
        icon: '🎖️'
      },
      {
        id: 'capital_gains',
        name: 'Capital Gains Mastery',
        description: 'Optimize investment taxes',
        level: 0,
        maxLevel: 5,
        prerequisites: ['hra_magic', 'nps_mastery'],
        benefits: ['LTCG/STCG calculator', 'Tax harvesting suggestions'],
        icon: '📈'
      },
      {
        id: 'tax_planning',
        name: 'Advanced Tax Planning',
        description: 'Comprehensive tax optimization',
        level: 0,
        maxLevel: 3,
        prerequisites: ['capital_gains'],
        benefits: ['Full tax optimization report', 'CPA consultation credits'],
        icon: '🏆'
      }
    ]
  },
  {
    id: 'entrepreneurial_craft',
    name: 'Entrepreneurial Craft',
    description: 'Build additional income streams',
    icon: '🚀',
    color: 'from-amber-600 to-amber-800',
    skills: [
      {
        id: 'side_hustle',
        name: 'Side Hustle Basics',
        description: 'Start earning extra income',
        level: 0,
        maxLevel: 3,
        prerequisites: [],
        benefits: ['Side hustle ideas', 'Time vs money calculator'],
        icon: '💡'
      },
      {
        id: 'freelance_mastery',
        name: 'Freelance Mastery',
        description: 'Turn skills into income',
        level: 0,
        maxLevel: 5,
        prerequisites: ['side_hustle'],
        benefits: ['Rate calculator', 'Client management tips'],
        icon: '💻'
      },
      {
        id: 'passive_income',
        name: 'Passive Income Streams',
        description: 'Money that works while you sleep',
        level: 0,
        maxLevel: 5,
        prerequisites: ['freelance_mastery'],
        benefits: ['Passive income ideas', 'Dividend tracking'],
        icon: '🌙'
      },
      {
        id: 'business_basics',
        name: 'Business Fundamentals',
        description: 'Start your own venture',
        level: 0,
        maxLevel: 3,
        prerequisites: ['passive_income'],
        benefits: ['Business plan templates', 'GST guidance', 'Legal basics'],
        icon: '🏢'
      }
    ]
  }
]

// Title definitions with unlock criteria
export const TITLES = [
  { id: 'newcomer', name: 'Newcomer', description: 'Just started the journey', icon: '🌱', unlockLevel: 1 },
  { id: 'budget_guardian', name: 'Budget Guardian', description: 'Master of budgeting', icon: '🛡️', unlockLevel: 10 },
  { id: 'debt_slayer', name: 'Debt Slayer', description: 'Conquered major debt', icon: '⚔️', unlockLevel: 15 },
  { id: 'steady_saver', name: 'Steady Saver', description: 'Consistent saver', icon: '💎', unlockLevel: 20 },
  { id: 'investment_initiate', name: 'Investment Initiate', description: 'First investments made', icon: '📈', unlockLevel: 25 },
  { id: 'rainmaker', name: 'Rainmaker', description: '20%+ savings rate achieved', icon: '🌧️', unlockLevel: 30 },
  { id: 'wealth_architect', name: 'Wealth Architect', description: 'Built strong foundations', icon: '🏛️', unlockLevel: 40 },
  { id: 'financial_master', name: 'Financial Master', description: 'True mastery achieved', icon: '👑', unlockLevel: 50 }
]

// Calculate level from XP
export function calculateLevel(experience: number): number {
  for (let i = LEVEL_MILESTONES.length - 1; i >= 0; i--) {
    if (experience >= LEVEL_MILESTONES[i].xpRequired) {
      return LEVEL_MILESTONES[i].level
    }
  }
  return 1
}

// Get XP needed for next level
export function getXPForNextLevel(currentXP: number): { current: number; required: number; percent: number } {
  const currentLevel = calculateLevel(currentXP)
  const currentMilestone = LEVEL_MILESTONES.find(m => m.level === currentLevel)
  const nextMilestone = LEVEL_MILESTONES.find(m => m.level > currentLevel)
  
  if (!nextMilestone) {
    return { current: currentXP, required: currentXP, percent: 100 }
  }
  
  const baseXP = currentMilestone?.xpRequired || 0
  const progress = currentXP - baseXP
  const required = nextMilestone.xpRequired - baseXP
  
  return {
    current: progress,
    required,
    percent: Math.min(100, (progress / required) * 100)
  }
}

// Get unlocked titles for a level
export function getUnlockedTitles(level: number): typeof TITLES {
  return TITLES.filter(t => t.unlockLevel <= level)
}

// Get skill tree progress
export function getSkillTreeProgress(tree: SkillTree): { learned: number; total: number; percent: number } {
  const totalPossible = tree.skills.reduce((sum, skill) => sum + skill.maxLevel, 0)
  const learned = tree.skills.reduce((sum, skill) => sum + skill.level, 0)
  return {
    learned,
    total: totalPossible,
    percent: totalPossible > 0 ? (learned / totalPossible) * 100 : 0
  }
}

// Check if skill can be unlocked
export function canUnlockSkill(skill: SkillNode, allSkills: SkillNode[]): boolean {
  if (skill.level >= skill.maxLevel) return false
  
  return skill.prerequisites.every(prereqId => {
    const prereq = allSkills.find(s => s.id === prereqId)
    return prereq && prereq.level > 0
  })
}
