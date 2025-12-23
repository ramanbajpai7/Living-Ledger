// Gemini AI Service - Free tier integration
// Uses Google's Gemini API for natural language understanding

const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent'

interface ExpenseData {
  amount: number
  category: string
  merchant: string
  description: string
  date: string
}

interface GeminiResponse {
  type: 'expense' | 'query' | 'chat'
  expense?: ExpenseData
  answer?: string
  queryType?: string
}

// Parse expense from AI response
function parseAIExpenseResponse(text: string): ExpenseData | null {
  try {
    // Try to extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      const data = JSON.parse(jsonMatch[0])
      if (data.amount) {
        return {
          amount: Number(data.amount) || 0,
          category: data.category || 'other',
          merchant: data.merchant || '',
          description: data.description || '',
          date: data.date || new Date().toISOString().split('T')[0]
        }
      }
    }
  } catch (e) {
    console.error('Failed to parse AI response:', e)
  }
  return null
}

// Call Gemini API
export async function callGeminiAPI(
  prompt: string, 
  apiKey: string,
  transactions: any[] = []
): Promise<GeminiResponse> {
  // Build context about user's spending
  const recentSpending = transactions.slice(0, 10).map(tx => 
    `${tx.category}: ₹${tx.amount}`
  ).join(', ')

  const systemPrompt = `You are a helpful AI expense tracking assistant for an Indian user. 
Your job is to help users log expenses and answer questions about their spending.

RULES:
1. If the user mentions paying/spending money, extract the expense details and respond with JSON:
   {"type": "expense", "amount": NUMBER, "category": "food|transport|shopping|groceries|entertainment|utilities|medical|other", "merchant": "NAME", "description": "BRIEF DESC", "date": "YYYY-MM-DD"}

2. If asking about spending, provide a helpful natural language answer.

3. Categories to use: food, food_delivery, transport, shopping, groceries, entertainment, utilities, rent, medical, education, subscriptions, personal, other

4. For dates: "today" = ${new Date().toISOString().split('T')[0]}, "yesterday" = ${new Date(Date.now() - 86400000).toISOString().split('T')[0]}

5. Currency is Indian Rupees (₹).

Recent user spending: ${recentSpending || 'No recent transactions'}

User message: ${prompt}`

  try {
    const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: systemPrompt }] }],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 500
        }
      })
    })

    if (!response.ok) {
      const error = await response.text()
      console.error('Gemini API error:', error)
      throw new Error('API request failed')
    }

    const data = await response.json()
    const aiText = data.candidates?.[0]?.content?.parts?.[0]?.text || ''

    // Check if it's an expense
    const expense = parseAIExpenseResponse(aiText)
    if (expense && expense.amount > 0) {
      return { type: 'expense', expense, answer: aiText }
    }

    // It's a chat/query response
    return { type: 'chat', answer: aiText }

  } catch (error) {
    console.error('Gemini API call failed:', error)
    return { 
      type: 'chat', 
      answer: "I couldn't process that. Please try rephrasing or check your API key." 
    }
  }
}

// Simple fallback parser (no API needed)
export function parseExpenseLocally(text: string): ExpenseData | null {
  const lowerText = text.toLowerCase()
  
  // Skip questions
  if (lowerText.includes('?') || /^(how|what|show|list|where)/.test(lowerText)) {
    return null
  }

  // Extract amount
  const amountPatterns = [
    /(?:rs\.?|₹|inr)\s*(\d+(?:,\d{3})*(?:\.\d{2})?)/i,
    /(\d+(?:,\d{3})*(?:\.\d{2})?)\s*(?:rs\.?|₹|rupees?)/i,
    /(?:paid|spent|cost|for)\s*(\d+(?:,\d{3})*)/i,
    /(\d+(?:,\d{3})*)\s*(?:paid|for|on)/i,
  ]

  let amount = 0
  for (const pattern of amountPatterns) {
    const match = text.match(pattern)
    if (match) {
      amount = parseFloat(match[1].replace(/,/g, ''))
      break
    }
  }

  if (amount === 0) return null

  // Detect category
  const categoryKeywords: Record<string, string[]> = {
    food: ['food', 'lunch', 'dinner', 'breakfast', 'meal', 'restaurant', 'cafe'],
    food_delivery: ['zomato', 'swiggy', 'delivery', 'order'],
    transport: ['cab', 'taxi', 'uber', 'ola', 'auto', 'metro', 'bus', 'fuel', 'petrol'],
    shopping: ['shopping', 'amazon', 'flipkart', 'clothes', 'shoes'],
    groceries: ['grocery', 'vegetables', 'bigbasket', 'blinkit', 'zepto'],
    entertainment: ['movie', 'netflix', 'game', 'concert'],
    medical: ['doctor', 'medicine', 'pharmacy', 'hospital'],
    utilities: ['electricity', 'water', 'gas', 'internet', 'bill'],
  }

  let category = 'other'
  for (const [cat, keywords] of Object.entries(categoryKeywords)) {
    if (keywords.some(kw => lowerText.includes(kw))) {
      category = cat
      break
    }
  }

  // Extract merchant
  const merchantPatterns: Record<string, RegExp> = {
    'Zomato': /zomato/i, 'Swiggy': /swiggy/i, 'Uber': /uber/i,
    'Ola': /ola/i, 'Amazon': /amazon/i, 'Flipkart': /flipkart/i,
  }
  let merchant = ''
  for (const [name, pattern] of Object.entries(merchantPatterns)) {
    if (pattern.test(text)) { merchant = name; break }
  }

  // Detect date
  let date = new Date().toISOString().split('T')[0]
  if (/yesterday/i.test(lowerText)) {
    date = new Date(Date.now() - 86400000).toISOString().split('T')[0]
  }

  return {
    amount,
    category,
    merchant,
    description: text.slice(0, 100),
    date
  }
}
