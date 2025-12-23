// Local OCR using Tesseract.js - runs in browser, no API needed
// Uses dynamic import to avoid SSR issues

export interface OCRResult {
  text: string
  confidence: number
}

export interface ParsedReceipt {
  merchant: string
  amount: number
  date: string
  category: string
  items: string[]
  confidence: number
}

// Perform OCR on an image - dynamically imports Tesseract.js
export async function performOCR(imageUrl: string, onProgress?: (progress: number) => void): Promise<OCRResult> {
  // Check if we're in browser
  if (typeof window === 'undefined') {
    console.error('OCR can only run in browser')
    return { text: '', confidence: 0 }
  }

  try {
    // Dynamic import to avoid SSR issues
    const Tesseract = (await import('tesseract.js')).default
    
    const result = await Tesseract.recognize(
      imageUrl,
      'eng', // Language
      {
        logger: (m: any) => {
          if (m.status === 'recognizing text' && onProgress) {
            onProgress(m.progress * 100)
          }
          // Also log loading phases
          if (m.status === 'loading tesseract core' && onProgress) {
            onProgress(10)
          }
          if (m.status === 'initializing tesseract' && onProgress) {
            onProgress(20)
          }
          if (m.status === 'loading language traineddata' && onProgress) {
            onProgress(30)
          }
        }
      }
    )

    return {
      text: result.data.text,
      confidence: result.data.confidence / 100
    }
  } catch (error) {
    console.error('OCR error:', error)
    return { text: '', confidence: 0 }
  }
}

// Parse receipt text to extract structured data
export function parseReceiptText(text: string): ParsedReceipt {
  const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0)
  const fullText = text.toLowerCase()
  
  let merchant = ''
  let amount = 0
  let date = new Date().toISOString().split('T')[0]
  let category = 'other'
  const items: string[] = []

  // Extract amount - expanded patterns for Indian documents including railway tickets
  const amountPatterns = [
    // Railway/IRCTC patterns
    /(?:total\s*fare|fare\s*charged|ticket\s*fare|fare)[:\s]*(?:rs\.?|\u20B9)?[\s]*([\d,]+(?:\.\d{2})?)/i,
    /(?:amount|amt)[:\s]*(?:rs\.?|\u20B9)?[\s]*([\d,]+(?:\.\d{2})?)/i,
    // General patterns
    /(?:total|grand\s*total|net\s*amount|payable|due)[:\s]*(?:rs\.?|\u20B9)?[\s]*([\d,]+(?:\.\d{2})?)/i,
    /(?:rs\.?|\u20B9)[\s]*([\d,]+(?:\.\d{2})?)/i,
    // Amount with INR
    /(?:inr)[\s]*([\d,]+(?:\.\d{2})?)/i,
    // Just numbers followed by currency indicators
    /([\d,]+(?:\.\d{2})?)[\s]*(?:only|\/-|rs\.?|inr)/i,
  ]

  // First pass: look for specific fare/total patterns
  for (const line of lines) {
    for (const pattern of amountPatterns) {
      const match = line.match(pattern)
      if (match && match[1]) {
        const parsed = parseFloat(match[1].replace(/,/g, ''))
        if (parsed > amount && parsed < 100000) { // Reasonable fare limit
          amount = parsed
        }
      }
    }
  }

  // If no amount found, look for standalone numbers that could be fares
  if (amount === 0) {
    const allNumbers: number[] = []
    for (const line of lines) {
      const matches = line.match(/\b(\d{2,5}(?:\.\d{2})?)\b/g)
      if (matches) {
        matches.forEach(m => {
          const num = parseFloat(m)
          if (num >= 50 && num <= 50000) { // Reasonable range for fares
            allNumbers.push(num)
          }
        })
      }
    }
    // Pick the largest reasonable number as the fare
    if (allNumbers.length > 0) {
      amount = Math.max(...allNumbers)
    }
  }

  // Extract date - multiple patterns
  const datePatterns = [
    /(\d{1,2})[\/-](\d{1,2})[\/-](\d{2,4})/,
    /(\d{1,2})\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[\s,]*(\d{2,4})?/i,
    /(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})/, // ISO format
  ]

  for (const line of lines) {
    for (let i = 0; i < datePatterns.length; i++) {
      const pattern = datePatterns[i]
      const match = line.match(pattern)
      if (match) {
        try {
          let day, month, year
          if (i === 2) {
            // ISO format YYYY-MM-DD
            year = match[1]
            month = match[2]
            day = match[3]
          } else if (i === 0) {
            day = match[1]
            month = match[2]
            year = match[3] || new Date().getFullYear().toString()
          }
          if (year && year.length === 2) year = '20' + year
          if (day && month && year) {
            date = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`
            break
          }
        } catch (e) {
          // Keep default date
        }
      }
    }
  }

  // Detect merchant and category - expanded for Indian services
  const merchantPatterns = [
    { keywords: ['irctc', 'indian railway', 'railways', 'pnr', 'train', 'reservation'], merchant: 'Indian Railways', category: 'transport' },
    { keywords: ['zomato'], merchant: 'Zomato', category: 'food_delivery' },
    { keywords: ['swiggy'], merchant: 'Swiggy', category: 'food_delivery' },
    { keywords: ['uber', 'uber eats'], merchant: 'Uber', category: 'transport' },
    { keywords: ['ola'], merchant: 'Ola', category: 'transport' },
    { keywords: ['rapido'], merchant: 'Rapido', category: 'transport' },
    { keywords: ['amazon'], merchant: 'Amazon', category: 'shopping' },
    { keywords: ['flipkart'], merchant: 'Flipkart', category: 'shopping' },
    { keywords: ['bigbasket'], merchant: 'BigBasket', category: 'groceries' },
    { keywords: ['blinkit', 'grofers'], merchant: 'Blinkit', category: 'groceries' },
    { keywords: ['zepto'], merchant: 'Zepto', category: 'groceries' },
    { keywords: ['dominos', 'domino'], merchant: 'Dominos', category: 'food' },
    { keywords: ['mcdonald', 'mcdonalds'], merchant: 'McDonalds', category: 'food' },
    { keywords: ['kfc'], merchant: 'KFC', category: 'food' },
    { keywords: ['pizza hut'], merchant: 'Pizza Hut', category: 'food' },
    { keywords: ['starbucks'], merchant: 'Starbucks', category: 'food' },
    { keywords: ['cafe coffee'], merchant: 'Cafe Coffee Day', category: 'food' },
    { keywords: ['bookmyshow', 'book my show'], merchant: 'BookMyShow', category: 'entertainment' },
    { keywords: ['pvr', 'inox', 'cinema'], merchant: 'Cinema', category: 'entertainment' },
    { keywords: ['pharmacy', 'medical', 'apollo', 'medplus'], merchant: 'Pharmacy', category: 'medical' },
    { keywords: ['electricity', 'power', 'bescom'], merchant: 'Electricity Bill', category: 'utilities' },
    { keywords: ['water', 'bwssb'], merchant: 'Water Bill', category: 'utilities' },
    { keywords: ['gas', 'indane', 'bharat gas', 'hp gas'], merchant: 'Gas', category: 'utilities' },
    { keywords: ['airtel', 'jio', 'vodafone', 'vi', 'bsnl'], merchant: 'Mobile Recharge', category: 'utilities' },
  ]

  for (const { keywords, merchant: m, category: c } of merchantPatterns) {
    if (keywords.some(k => fullText.includes(k))) {
      merchant = m
      category = c
      break
    }
  }

  // If no known merchant, try to extract from first few lines
  if (!merchant && lines.length > 0) {
    merchant = lines[0].substring(0, 50).replace(/[^a-zA-Z0-9\s]/g, '').trim()
  }

  // Calculate confidence
  let confidence = 0.3
  if (amount > 0) confidence += 0.3
  if (merchant) confidence += 0.2
  if (category !== 'other') confidence += 0.2

  return {
    merchant: merchant || 'Unknown',
    amount,
    date,
    category,
    items,
    confidence
  }
}

// Combined function: OCR + Parse
export async function scanReceipt(imageUrl: string, onProgress?: (progress: number) => void): Promise<ParsedReceipt> {
  const ocrResult = await performOCR(imageUrl, onProgress)
  
  console.log('OCR Text extracted:', ocrResult.text.substring(0, 200)) // Debug log
  
  if (!ocrResult.text) {
    return {
      merchant: '',
      amount: 0,
      date: new Date().toISOString().split('T')[0],
      category: 'other',
      items: [],
      confidence: 0
    }
  }

  const parsed = parseReceiptText(ocrResult.text)
  
  // Adjust confidence based on OCR confidence
  parsed.confidence = (parsed.confidence + ocrResult.confidence) / 2

  console.log('Parsed result:', parsed) // Debug log
  
  return parsed
}
