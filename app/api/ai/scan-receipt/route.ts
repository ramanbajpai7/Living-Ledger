import { NextRequest, NextResponse } from "next/server"

// Try multiple Gemini models in order of preference
const GEMINI_MODELS = [
  'gemini-1.5-flash-latest',
  'gemini-1.5-pro-latest', 
  'gemini-pro-vision',
  'gemini-pro'
]

interface ReceiptData {
  merchant: string
  amount: number
  date: string
  category: string
  items: string[]
  confidence: number
}

async function callGeminiWithModel(model: string, apiKey: string, base64Image: string, mimeType: string, prompt: string): Promise<any> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`
  
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType,
              data: base64Image
            }
          }
        ]
      }],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 500
      }
    })
  })

  return response
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const image = formData.get('image') as File
    const apiKey = process.env.GEMINI_API_KEY

    if (!image) {
      return NextResponse.json({ error: 'No image provided' }, { status: 400 })
    }

    // Convert image to base64
    const bytes = await image.arrayBuffer()
    const base64Image = Buffer.from(bytes).toString('base64')
    const mimeType = image.type || 'image/jpeg'

    // If no API key, return helpful message
    if (!apiKey) {
      return NextResponse.json({
        merchant: '',
        amount: 0,
        date: new Date().toISOString().split('T')[0],
        category: 'other',
        items: [],
        confidence: 0,
        error: 'GEMINI_API_KEY not configured. Add it to .env.local for receipt scanning.',
        needsManualEntry: true
      })
    }

    const prompt = `Analyze this receipt image and extract the following information. Return ONLY a JSON object with these fields:
{
  "merchant": "store/restaurant name",
  "amount": total amount as a number (just the number, no currency symbol),
  "date": "YYYY-MM-DD format",
  "category": one of: food, food_delivery, groceries, shopping, transport, medical, entertainment, utilities, other,
  "items": ["list", "of", "items"],
  "confidence": 0.0 to 1.0 how confident you are
}

If you cannot read something, make your best guess. For Indian receipts, look for words like "Total", "Grand Total", "Amount Due" for the amount.`

    // Try each model until one works
    let lastError = null
    for (const model of GEMINI_MODELS) {
      try {
        console.log(`Trying model: ${model}`)
        const response = await callGeminiWithModel(model, apiKey, base64Image, mimeType, prompt)
        
        if (response.ok) {
          const data = await response.json()
          const aiText = data.candidates?.[0]?.content?.parts?.[0]?.text || ''
          
          // Parse the JSON from AI response
          try {
            const jsonMatch = aiText.match(/\{[\s\S]*\}/)
            if (jsonMatch) {
              const parsed = JSON.parse(jsonMatch[0])
              console.log(`Success with model: ${model}`)
              return NextResponse.json({
                merchant: parsed.merchant || 'Unknown',
                amount: Number(parsed.amount) || 0,
                date: parsed.date || new Date().toISOString().split('T')[0],
                category: parsed.category || 'other',
                items: parsed.items || [],
                confidence: parsed.confidence || 0.8,
                model: model
              })
            }
          } catch (parseError) {
            console.error('Failed to parse AI response:', parseError)
          }
        } else {
          const errorText = await response.text()
          const errorData = JSON.parse(errorText)
          
          // Check if it's a rate limit error
          if (errorData.error?.code === 429) {
            console.log(`Rate limited on model ${model}, trying next...`)
            lastError = 'Rate limit exceeded. Please wait a moment and try again.'
            continue // Try next model
          }
          
          // Check if model not found
          if (errorData.error?.code === 404) {
            console.log(`Model ${model} not found, trying next...`)
            continue
          }
          
          lastError = errorData.error?.message || 'API error'
        }
      } catch (modelError) {
        console.error(`Error with model ${model}:`, modelError)
        continue
      }
    }

    // All models failed - return for manual entry
    return NextResponse.json({
      merchant: '',
      amount: 0,
      date: new Date().toISOString().split('T')[0],
      category: 'other',
      items: [],
      confidence: 0,
      error: lastError || 'All models failed. Please enter details manually.',
      needsManualEntry: true
    })

  } catch (error) {
    console.error('Receipt scan error:', error)
    return NextResponse.json({ 
      error: 'Failed to process receipt. Please enter details manually.',
      merchant: '',
      amount: 0,
      date: new Date().toISOString().split('T')[0],
      category: 'other',
      items: [],
      confidence: 0,
      needsManualEntry: true
    })
  }
}
