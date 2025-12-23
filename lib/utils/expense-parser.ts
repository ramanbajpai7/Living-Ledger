// Expense Parser - Convert natural language to structured expense
// Examples: "Paid 500 for cab yesterday", "Lunch at McDonald's 350", "₹2000 rent"

export interface ParsedExpense {
  amount: number
  category: string
  merchant: string
  description: string
  date: Date
  confidence: number // 0-1 how confident we are in the parse
}

// Category keywords mapping
const CATEGORY_KEYWORDS: Record<string, string[]> = {
  food: ['food', 'lunch', 'dinner', 'breakfast', 'snack', 'meal', 'eat', 'restaurant', 'cafe', 'coffee', 'tea', 'pizza', 'burger', 'biryani', 'thali', 'dosa', 'idli'],
  food_delivery: ['zomato', 'swiggy', 'delivery', 'order', 'uber eats', 'dominos', 'pizza hut'],
  transport: ['cab', 'taxi', 'uber', 'ola', 'auto', 'rickshaw', 'metro', 'bus', 'train', 'fuel', 'petrol', 'diesel', 'parking'],
  shopping: ['shopping', 'amazon', 'flipkart', 'myntra', 'clothes', 'shoes', 'electronics', 'gadget', 'phone', 'laptop'],
  groceries: ['grocery', 'groceries', 'vegetables', 'fruits', 'milk', 'bread', 'bigbasket', 'blinkit', 'zepto', 'instamart', 'supermarket', 'kirana'],
  entertainment: ['movie', 'netflix', 'prime', 'hotstar', 'spotify', 'game', 'gaming', 'concert', 'show', 'theatre', 'bowling', 'arcade'],
  utilities: ['electricity', 'water', 'gas', 'internet', 'wifi', 'broadband', 'phone bill', 'recharge', 'dth'],
  rent: ['rent', 'house rent', 'apartment', 'flat', 'pg', 'hostel'],
  medical: ['doctor', 'hospital', 'medicine', 'pharmacy', 'medical', 'health', 'clinic', 'dental', 'lab test'],
  education: ['book', 'course', 'class', 'tuition', 'coaching', 'udemy', 'coursera', 'education', 'school', 'college', 'fees'],
  subscriptions: ['subscription', 'premium', 'membership', 'gym', 'fitness'],
  investment: ['invest', 'mutual fund', 'sip', 'stocks', 'crypto', 'fd', 'rd'],
  emi: ['emi', 'loan', 'credit card', 'payment'],
  travel: ['flight', 'hotel', 'trip', 'vacation', 'holiday', 'booking', 'makemytrip', 'goibibo', 'oyo'],
  personal: ['salon', 'haircut', 'spa', 'grooming', 'beauty', 'cosmetics'],
  gifts: ['gift', 'birthday', 'anniversary', 'present', 'donation'],
  other: []
}

// Common merchant patterns
const MERCHANT_PATTERNS: Record<string, RegExp> = {
  'Zomato': /zomato/i,
  'Swiggy': /swiggy/i,
  'Uber': /uber/i,
  'Ola': /ola/i,
  'Amazon': /amazon/i,
  'Flipkart': /flipkart/i,
  'Netflix': /netflix/i,
  'Spotify': /spotify/i,
  'BigBasket': /bigbasket/i,
  'Blinkit': /blinkit/i,
  'Zepto': /zepto/i,
}

// Date patterns
const DATE_PATTERNS = [
  { pattern: /today/i, offset: 0 },
  { pattern: /yesterday/i, offset: -1 },
  { pattern: /day before/i, offset: -2 },
  { pattern: /last week/i, offset: -7 },
  { pattern: /(\d{1,2})[\/\-](\d{1,2})[\/\-]?(\d{2,4})?/i, type: 'date' },
  { pattern: /(\d{1,2})\s*(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i, type: 'month' },
]

// Amount patterns
const AMOUNT_PATTERNS = [
  /(?:rs\.?|₹|inr)\s*(\d+(?:,\d{3})*(?:\.\d{2})?)/i,  // ₹500, Rs 500, Rs. 500
  /(\d+(?:,\d{3})*(?:\.\d{2})?)\s*(?:rs\.?|₹|inr|rupees?)/i,  // 500 Rs, 500 rupees
  /(?:paid|spent|cost|for|of)\s*(\d+(?:,\d{3})*(?:\.\d{2})?)/i,  // paid 500, spent 500
  /(\d+(?:,\d{3})*(?:\.\d{2})?)\s*(?:only|bucks)/i,  // 500 only
  /^(\d+(?:,\d{3})*(?:\.\d{2})?)$/,  // just a number
]

export function parseExpenseFromText(text: string): ParsedExpense | null {
  const lowerText = text.toLowerCase().trim()
  
  // Skip if it looks like a question
  if (lowerText.includes('?') || lowerText.startsWith('how') || 
      lowerText.startsWith('what') || lowerText.startsWith('show') ||
      lowerText.startsWith('list') || lowerText.startsWith('tell')) {
    return null
  }

  // Extract amount
  let amount = 0
  for (const pattern of AMOUNT_PATTERNS) {
    const match = text.match(pattern)
    if (match && match[1]) {
      amount = parseFloat(match[1].replace(/,/g, ''))
      break
    }
  }

  if (amount === 0) {
    return null // No valid amount found
  }

  // Extract category
  let category = 'other'
  let maxMatches = 0
  for (const [cat, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    const matches = keywords.filter(kw => lowerText.includes(kw)).length
    if (matches > maxMatches) {
      maxMatches = matches
      category = cat
    }
  }

  // Extract merchant
  let merchant = ''
  for (const [name, pattern] of Object.entries(MERCHANT_PATTERNS)) {
    if (pattern.test(text)) {
      merchant = name
      break
    }
  }

  // Extract date
  let date = new Date()
  for (const dp of DATE_PATTERNS) {
    if ('offset' in dp && dp.pattern.test(lowerText)) {
      date = new Date()
      date.setDate(date.getDate() + dp.offset)
      break
    }
  }

  // Generate description
  const description = text
    .replace(/(?:rs\.?|₹|inr)\s*\d+/gi, '')
    .replace(/\d+\s*(?:rs\.?|₹|inr|rupees?)/gi, '')
    .replace(/today|yesterday|day before/gi, '')
    .replace(/paid|spent|for/gi, '')
    .trim()

  // Calculate confidence
  let confidence = 0.5
  if (amount > 0) confidence += 0.2
  if (category !== 'other') confidence += 0.15
  if (merchant) confidence += 0.1
  if (date) confidence += 0.05

  return {
    amount,
    category,
    merchant: merchant || extractMerchantFromText(text),
    description: description || `${category} expense`,
    date,
    confidence: Math.min(confidence, 1)
  }
}

// Try to extract merchant name from text
function extractMerchantFromText(text: string): string {
  // Look for "at <merchant>" or "from <merchant>"
  const atMatch = text.match(/(?:at|from|@)\s+([A-Za-z][A-Za-z0-9\s']+)/i)
  if (atMatch) {
    return atMatch[1].trim().split(/\s+/).slice(0, 2).join(' ')
  }
  return ''
}

// Format parsed expense for display
export function formatParsedExpense(expense: ParsedExpense): string {
  const dateStr = expense.date.toLocaleDateString('en-IN', { 
    day: 'numeric', 
    month: 'short' 
  })
  
  return `₹${expense.amount.toLocaleString()} • ${expense.category} • ${dateStr}${
    expense.merchant ? ` • ${expense.merchant}` : ''
  }`
}

// Suggest corrections for a parsed expense
export function getSuggestions(expense: ParsedExpense): string[] {
  const suggestions: string[] = []
  
  if (expense.category === 'other') {
    suggestions.push('Tap to choose a category')
  }
  
  if (!expense.merchant) {
    suggestions.push('Add merchant name')
  }
  
  if (expense.confidence < 0.7) {
    suggestions.push('Review details before saving')
  }
  
  return suggestions
}
