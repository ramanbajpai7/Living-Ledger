"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { 
  Mic, MicOff, Send, Bot, Check, X, Loader2, 
  Sparkles, MessageCircle, Receipt, ChevronDown
} from "lucide-react"
import { parseExpenseLocally } from "@/lib/utils/gemini-service"

interface EasyAIAssistantProps {
  userId: string
  onAddExpense: (expense: any) => Promise<void>
  onRefresh: () => void
}

interface ParsedExpense {
  amount: number
  category: string
  merchant: string
  description: string
  date: string
}

const QUICK_EXAMPLES = [
  "Zomato order 350",
  "Uber cab 180 yesterday",
  "Coffee 150",
  "Grocery shopping 2000",
]

const CATEGORY_EMOJIS: Record<string, string> = {
  food: "🍕",
  food_delivery: "🛵",
  transport: "🚕",
  shopping: "🛍️",
  groceries: "🥬",
  entertainment: "🎬",
  utilities: "💡",
  medical: "🏥",
  rent: "🏠",
  education: "📚",
  subscriptions: "📱",
  personal: "✨",
  other: "📦",
}

export default function EasyAIAssistant({ userId, onAddExpense, onRefresh }: EasyAIAssistantProps) {
  const [input, setInput] = useState("")
  const [isListening, setIsListening] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [parsedExpense, setParsedExpense] = useState<ParsedExpense | null>(null)
  const [showSuccess, setShowSuccess] = useState(false)
  const [speechSupported, setSpeechSupported] = useState(false)
  const [recentExpenses, setRecentExpenses] = useState<ParsedExpense[]>([])
  const inputRef = useRef<HTMLInputElement>(null)
  const recognitionRef = useRef<any>(null)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      setSpeechSupported(!!SpeechRecognition)
    }
  }, [])

  // Voice Recognition
  const startListening = useCallback(() => {
    if (!speechSupported) return

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    const recognition = new SpeechRecognition()
    
    recognition.continuous = false
    recognition.interimResults = true
    recognition.lang = 'en-IN'
    
    recognition.onstart = () => setIsListening(true)
    
    recognition.onresult = (event: any) => {
      let transcript = ''
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript
      }
      setInput(transcript)
      
      if (event.results[event.results.length - 1].isFinal) {
        setIsListening(false)
        // Auto-process after voice input
        setTimeout(() => processInput(transcript), 300)
      }
    }
    
    recognition.onerror = () => setIsListening(false)
    recognition.onend = () => setIsListening(false)
    
    recognitionRef.current = recognition
    recognition.start()
  }, [speechSupported])

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop()
      setIsListening(false)
    }
  }, [])

  // Process input
  const processInput = async (text?: string) => {
    const inputText = text || input.trim()
    if (!inputText) return

    setIsProcessing(true)
    
    // Use local parser (fast, works offline)
    const expense = parseExpenseLocally(inputText)
    
    if (expense && expense.amount > 0) {
      setParsedExpense(expense)
    } else {
      // Not an expense, show helpful message
      setParsedExpense(null)
      setInput('')
    }
    
    setIsProcessing(false)
  }

  // Confirm and save expense
  const confirmExpense = async () => {
    if (!parsedExpense) return

    setIsProcessing(true)
    try {
      await onAddExpense({
        userId,
        amount: parsedExpense.amount,
        category: parsedExpense.category,
        description: parsedExpense.description,
        merchant: parsedExpense.merchant,
        date: new Date(parsedExpense.date),
        type: 'expense'
      })

      // Show success
      setShowSuccess(true)
      setRecentExpenses(prev => [parsedExpense, ...prev].slice(0, 3))
      
      // Reset
      setTimeout(() => {
        setShowSuccess(false)
        setParsedExpense(null)
        setInput('')
        onRefresh()
      }, 1500)

    } catch (error) {
      console.error('Failed to save:', error)
    }
    setIsProcessing(false)
  }

  const cancelExpense = () => {
    setParsedExpense(null)
    setInput('')
    inputRef.current?.focus()
  }

  const handleQuickExample = (example: string) => {
    setInput(example)
    processInput(example)
  }

  return (
    <div className="space-y-4">
      {/* Main Input Card */}
      <Card className="bg-gradient-to-br from-violet-900/50 to-slate-800 border-violet-500/50 overflow-hidden">
        <CardContent className="p-6">
          {/* Header */}
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center">
              <Bot className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Quick Add Expense</h2>
              <p className="text-sm text-slate-400">Just type or speak what you paid</p>
            </div>
          </div>

          {/* Success Animation */}
          {showSuccess && (
            <div className="mb-4 p-4 bg-green-500/20 border border-green-500/50 rounded-xl flex items-center gap-3 animate-pulse">
              <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center">
                <Check className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-white font-medium">Expense Saved! +10 XP 🎮</p>
                <p className="text-sm text-green-300">₹{parsedExpense?.amount.toLocaleString()} added</p>
              </div>
            </div>
          )}

          {/* Parsed Expense Preview */}
          {parsedExpense && !showSuccess && (
            <div className="mb-4 p-4 bg-slate-700/50 border border-slate-600 rounded-xl">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-slate-400">I detected:</span>
                <Badge className="bg-violet-500/30 text-violet-300">AI Parsed</Badge>
              </div>
              
              <div className="flex items-center gap-4 mb-4">
                <div className="w-14 h-14 rounded-xl bg-slate-600 flex items-center justify-center text-3xl">
                  {CATEGORY_EMOJIS[parsedExpense.category] || "📦"}
                </div>
                <div className="flex-1">
                  <p className="text-2xl font-bold text-white">₹{parsedExpense.amount.toLocaleString()}</p>
                  <p className="text-slate-400 capitalize">{parsedExpense.category.replace('_', ' ')}</p>
                </div>
              </div>

              {parsedExpense.merchant && (
                <p className="text-sm text-slate-400 mb-3">
                  📍 {parsedExpense.merchant}
                </p>
              )}

              <div className="flex gap-2">
                <Button 
                  onClick={confirmExpense}
                  disabled={isProcessing}
                  className="flex-1 bg-green-600 hover:bg-green-700 h-12 text-base"
                >
                  {isProcessing ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      <Check className="w-5 h-5 mr-2" />
                      Save Expense
                    </>
                  )}
                </Button>
                <Button 
                  onClick={cancelExpense}
                  variant="outline"
                  className="border-slate-600 h-12"
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>
            </div>
          )}

          {/* Input Area */}
          {!parsedExpense && !showSuccess && (
            <>
              <div className="flex gap-2 mb-4">
                {/* Voice Button */}
                {speechSupported && (
                  <Button
                    type="button"
                    size="lg"
                    className={`w-14 h-14 rounded-xl flex-shrink-0 ${
                      isListening 
                        ? 'bg-red-500 hover:bg-red-600 animate-pulse' 
                        : 'bg-violet-600 hover:bg-violet-700'
                    }`}
                    onClick={isListening ? stopListening : startListening}
                    disabled={isProcessing}
                  >
                    {isListening ? (
                      <MicOff className="w-6 h-6" />
                    ) : (
                      <Mic className="w-6 h-6" />
                    )}
                  </Button>
                )}
                
                <div className="flex-1 relative">
                  <Input
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && processInput()}
                    placeholder={isListening ? "🎤 Listening..." : "Paid 500 for cab..."}
                    className={`h-14 text-lg bg-slate-700 border-slate-600 text-white px-4 ${isListening ? 'border-red-500 animate-pulse' : ''}`}
                    disabled={isProcessing || isListening}
                  />
                </div>

                <Button 
                  size="lg"
                  onClick={() => processInput()}
                  disabled={!input.trim() || isProcessing}
                  className="w-14 h-14 rounded-xl bg-cyan-600 hover:bg-cyan-700"
                >
                  {isProcessing ? (
                    <Loader2 className="w-6 h-6 animate-spin" />
                  ) : (
                    <Send className="w-6 h-6" />
                  )}
                </Button>
              </div>

              {/* Quick Examples */}
              <div className="flex flex-wrap gap-2">
                <span className="text-xs text-slate-500 w-full mb-1">Try:</span>
                {QUICK_EXAMPLES.map((example, idx) => (
                  <Button
                    key={idx}
                    size="sm"
                    variant="outline"
                    className="border-slate-600 text-slate-300 text-xs"
                    onClick={() => handleQuickExample(example)}
                  >
                    {example}
                  </Button>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Recent Additions */}
      {recentExpenses.length > 0 && (
        <Card className="bg-slate-800/50 border-slate-700">
          <CardContent className="py-3 px-4">
            <p className="text-xs text-slate-500 mb-2">Recently Added:</p>
            <div className="flex flex-wrap gap-2">
              {recentExpenses.map((exp, idx) => (
                <Badge key={idx} className="bg-slate-700 text-slate-300">
                  {CATEGORY_EMOJIS[exp.category]} ₹{exp.amount.toLocaleString()}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tips Card */}
      <Card className="bg-slate-800/30 border-slate-700/50">
        <CardContent className="py-4 px-4">
          <div className="flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-slate-400">
              <p className="font-medium text-slate-300 mb-1">Tips:</p>
              <ul className="space-y-1">
                <li>• Say or type like you're texting a friend</li>
                <li>• "Uber 280" or "Lunch at Dominos 450"</li>
                <li>• Add "yesterday" for past expenses</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
