// Narrative Engine for Living Ledger™
// Transforms boring transactions into epic adventure stories

import type { AdventureImpact } from '@/lib/models'

export interface NarrativeTransaction {
  narrative: string
  adventureImpact: AdventureImpact
  merchantNickname: string
  emotionalContext: 'need' | 'want' | 'impulse' | 'planned'
  questContribution?: string
}

// Merchant nickname mappings (Indian context + global)
const MERCHANT_NICKNAMES: Record<string, string> = {
  // Coffee & Beverages
  'starbucks': "Dragon's Roast Tavern",
  'cafe coffee day': "CCD Brewhouse",
  'barista': "Barista's Brew Hall",
  'chaayos': "Tea Sage Temple",
  
  // Food Delivery
  'zomato': "Feast Delivery Guild",
  'swiggy': "Swift Feast Runners",
  'uber eats': "Carriage Cuisine",
  'dominos': "Pizza Forge",
  'mcdonald': "Golden Arches Inn",
  'kfc': "Crispy Chicken Castle",
  
  // Groceries
  'bigbasket': "Markethold Village",
  'blinkit': "Flash Market",
  'zepto': "Speed Provisions",
  'dmart': "D-Mart Bazaar",
  'reliance fresh': "Fresh Realm Market",
  'more supermarket': "Abundant Stores",
  
  // E-commerce
  'amazon': "Artifact Bazaar",
  'flipkart': "Flip Traders Guild",
  'myntra': "Fashion Realm",
  'ajio': "Style Sanctuary",
  'nykaa': "Beauty Alchemist",
  
  // Entertainment
  'netflix': "Vision Crystal Stream",
  'amazon prime': "Prime Viewing Hall",
  'hotstar': "Star Vision Temple",
  'spotify': "Melody Scrolls",
  'youtube premium': "Tube Tower Premium",
  'bookmyshow': "Show Ticket Guild",
  
  // Transport
  'uber': "Swift Carriage",
  'ola': "Ola Riders",
  'rapido': "Rapid Mount",
  'metro': "Underground Rails",
  'indian railways': "Iron Horse Network",
  
  // Utilities
  'electricity': "Lightning Crystal Bill",
  'water bill': "Aqua Tribute",
  'gas': "Flame Essence Supply",
  'internet': "Connection Weave",
  'mobile recharge': "Signal Stone Recharge",
  
  // Banking
  'atm': "Gold Withdrawal Shrine",
  'bank transfer': "Treasury Portal",
  'upi': "Instant Gold Transfer",
  
  // Health
  'pharmacy': "Healer's Potion Shop",
  'apollo': "Apollo Healing Temple",
  'medplus': "Med Plus Apothecary",
  'hospital': "Restoration Sanctuary",
  'gym': "Strength Training Grounds",
  
  // Education
  'udemy': "Knowledge Scroll Shop",
  'coursera': "Academy of Courses",
  'skillshare': "Skill Sharing Guild",
  'books': "Wisdom Tome Merchant"
}

// Category to Adventure Impact mapping
const CATEGORY_IMPACT_MAP: Record<string, AdventureImpact> = {
  // Health (Necessities)
  'groceries': 'health',
  'utilities': 'health',
  'rent': 'health',
  'medical': 'health',
  'pharmacy': 'health',
  'insurance': 'health',
  'household': 'health',
  
  // Knowledge (Education)
  'education': 'knowledge',
  'books': 'knowledge',
  'courses': 'knowledge',
  'training': 'knowledge',
  'certification': 'knowledge',
  
  // Exploration (Travel & Experiences)
  'travel': 'exploration',
  'transport': 'exploration',
  'vacation': 'exploration',
  'experiences': 'exploration',
  'events': 'exploration',
  'movies': 'exploration',
  
  // Comfort (Lifestyle)
  'food_delivery': 'comfort',
  'dining': 'comfort',
  'coffee': 'comfort',
  'entertainment': 'comfort',
  'shopping': 'comfort',
  'clothing': 'comfort',
  'subscriptions': 'comfort',
  
  // Legacy (Savings & Investments)
  'savings': 'legacy',
  'investment': 'legacy',
  'mutual_funds': 'legacy',
  'stocks': 'legacy',
  'fd': 'legacy',
  'ppf': 'legacy',
  'sip': 'legacy'
}

// Narrative templates by adventure impact
const NARRATIVE_TEMPLATES: Record<AdventureImpact, string[]> = {
  health: [
    "Your ₹{amount} at '{merchant}' restores party vitality for {days} days",
    "₹{amount} spent at '{merchant}' - essential supplies secured!",
    "The realm's upkeep: ₹{amount} to '{merchant}' keeps your fortress running",
    "₹{amount} tribute to '{merchant}' - maintaining life's foundations"
  ],
  knowledge: [
    "₹{amount} invested in wisdom at '{merchant}' - knowledge is power!",
    "Your ₹{amount} at '{merchant}' unlocks new skill scrolls",
    "The path of learning: ₹{amount} to '{merchant}' sharpens your mind",
    "₹{amount} to '{merchant}' - investing in your future self"
  ],
  exploration: [
    "Adventure awaits! ₹{amount} at '{merchant}' for new horizons",
    "₹{amount} to '{merchant}' - collecting memories, not things",
    "The Explorer's ₹{amount} at '{merchant}' - experiences over possessions",
    "₹{amount} journey through '{merchant}' - stories to tell!"
  ],
  comfort: [
    "₹{amount} comfort break at '{merchant}' - you've earned it!",
    "Your ₹{amount} at '{merchant}' grants temporary buffs",
    "₹{amount} pleasure purchase at '{merchant}' - balance is key",
    "A ₹{amount} treat from '{merchant}' - small joys matter"
  ],
  legacy: [
    "₹{amount} to '{merchant}' - building your future fortress!",
    "The wise ₹{amount} at '{merchant}' grows your treasure hoard",
    "₹{amount} legacy investment via '{merchant}' - future you thanks present you!",
    "Your ₹{amount} at '{merchant}' compounds into greater treasures"
  ]
}

// Get merchant nickname
export function getMerchantNickname(merchant: string): string {
  const lowerMerchant = merchant.toLowerCase()
  
  // Check for exact match
  if (MERCHANT_NICKNAMES[lowerMerchant]) {
    return MERCHANT_NICKNAMES[lowerMerchant]
  }
  
  // Check for partial match
  for (const [key, nickname] of Object.entries(MERCHANT_NICKNAMES)) {
    if (lowerMerchant.includes(key) || key.includes(lowerMerchant)) {
      return nickname
    }
  }
  
  // Generate a generic fantasy name
  return `${merchant} Trading Post`
}

// Categorize adventure impact from category
export function categorizeAdventureImpact(category: string): AdventureImpact {
  const lowerCategory = category.toLowerCase().replace(/[^a-z_]/g, '_')
  
  if (CATEGORY_IMPACT_MAP[lowerCategory]) {
    return CATEGORY_IMPACT_MAP[lowerCategory]
  }
  
  // Check for partial matches
  for (const [key, impact] of Object.entries(CATEGORY_IMPACT_MAP)) {
    if (lowerCategory.includes(key) || key.includes(lowerCategory)) {
      return impact
    }
  }
  
  // Default to comfort for unknown categories
  return 'comfort'
}

// Detect emotional context from amount and time patterns
export function detectEmotionalContext(
  amount: number,
  category: string,
  hour: number,
  isWeekend: boolean
): 'need' | 'want' | 'impulse' | 'planned' {
  const impact = categorizeAdventureImpact(category)
  
  // Health and Knowledge are typically 'need' or 'planned'
  if (impact === 'health') return 'need'
  if (impact === 'legacy') return 'planned'
  
  // Late night purchases are often impulse
  if (hour >= 23 || hour <= 5) return 'impulse'
  
  // Large comfort purchases might be impulse
  if (impact === 'comfort' && amount > 2000) return 'impulse'
  
  // Weekend exploration is 'want'
  if (impact === 'exploration' && isWeekend) return 'want'
  
  // Default patterns
  if (impact === 'comfort') return 'want'
  if (impact === 'exploration') return 'want'
  if (impact === 'knowledge') return 'planned'
  
  return 'want'
}

// Generate narrative for a transaction
export function narrativizeTransaction(
  amount: number,
  merchant: string,
  category: string,
  createdAt: Date
): NarrativeTransaction {
  const merchantNickname = getMerchantNickname(merchant)
  const adventureImpact = categorizeAdventureImpact(category)
  const hour = createdAt.getHours()
  const isWeekend = createdAt.getDay() === 0 || createdAt.getDay() === 6
  const emotionalContext = detectEmotionalContext(amount, category, hour, isWeekend)
  
  // Select a random template
  const templates = NARRATIVE_TEMPLATES[adventureImpact]
  const template = templates[Math.floor(Math.random() * templates.length)]
  
  // Fill in the template
  const days = Math.ceil(amount / 500) // Rough estimate for groceries
  const narrative = template
    .replace('{amount}', amount.toLocaleString())
    .replace('{merchant}', merchantNickname)
    .replace('{days}', days.toString())
  
  return {
    narrative,
    adventureImpact,
    merchantNickname,
    emotionalContext
  }
}

// Get adventure impact icon
export function getAdventureImpactIcon(impact: AdventureImpact): string {
  const icons: Record<AdventureImpact, string> = {
    health: '❤️',
    knowledge: '📚',
    exploration: '🗺️',
    comfort: '☕',
    legacy: '💎'
  }
  return icons[impact]
}

// Get adventure impact color
export function getAdventureImpactColor(impact: AdventureImpact): string {
  const colors: Record<AdventureImpact, string> = {
    health: 'text-red-400',
    knowledge: 'text-blue-400',
    exploration: 'text-amber-400',
    comfort: 'text-purple-400',
    legacy: 'text-emerald-400'
  }
  return colors[impact]
}

// Get emotional context description
export function getEmotionalContextLabel(context: 'need' | 'want' | 'impulse' | 'planned'): string {
  const labels = {
    need: '🎯 Essential',
    want: '✨ Desired',
    impulse: '⚡ Impulsive',
    planned: '📋 Planned'
  }
  return labels[context]
}
