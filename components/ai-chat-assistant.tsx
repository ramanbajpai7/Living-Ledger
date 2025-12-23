"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { 
  Send, Bot, User, Sparkles, Check, X, Edit2, 
  TrendingUp, List, PieChart, Loader2, Mic, MicOff, Camera
} from "lucide-react"
import { parseExpenseFromText, formatParsedExpense, type ParsedExpense } from "@/lib/utils/expense-parser"
import { processQuery, generateWeeklySummary, type QueryResult } from "@/lib/utils/query-processor"

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  type?: 'text' | 'expense' | 'query_result' | 'action'
  data?: ParsedExpense | QueryResult | any
  timestamp: Date
}

interface AIChatAssistantProps {
  userId: string
  transactions: any[]
  onAddExpense: (expense: any) => Promise<void>
}

const QUICK_ACTIONS = [
  { label: "📊 Weekly summary", query: "Show my weekly summary" },
  { label: "🍕 Food spending", query: "How much did I spend on food this month?" },
  { label: "🚕 Transport costs", query: "Show my transport expenses" },
  { label: "📈 Top categories", query: "Where do I spend the most?" },
]

const EXAMPLE_INPUTS = [
  "Paid 450 for lunch at Dominos",
  "Uber cab 280 yesterday",
  "₹2000 grocery shopping",
  "Coffee 150 today",
]

// Speech Recognition Types
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList
}

interface SpeechRecognitionResultList {
  length: number
  item(index: number): SpeechRecognitionResult
  [index: number]: SpeechRecognitionResult
}

interface SpeechRecognitionResult {
  length: number
  item(index: number): SpeechRecognitionAlternative
  [index: number]: SpeechRecognitionAlternative
  isFinal: boolean
}

interface SpeechRecognitionAlternative {
  transcript: string
  confidence: number
}

export default function AIChatAssistant({ userId, transactions, onAddExpense }: AIChatAssistantProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: "👋 Hi! I'm your AI expense assistant. Just type what you spent in plain language, or ask me about your spending!\n\nTry: \"Paid 500 for cab\" or \"How much did I spend on food?\"",
      type: 'text',
      timestamp: new Date()
    }
  ])
  const [input, setInput] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [pendingExpense, setPendingExpense] = useState<ParsedExpense | null>(null)
  const [isListening, setIsListening] = useState(false)
  const [speechSupported, setSpeechSupported] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const recognitionRef = useRef<any>(null)

  // Check for speech recognition support
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      setSpeechSupported(!!SpeechRecognition)
    }
  }, [])

  useEffect(() => {
    // Scroll to bottom on new message
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  // Initialize speech recognition
  const startListening = useCallback(() => {
    if (!speechSupported) return

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    const recognition = new SpeechRecognition()
    
    recognition.continuous = false
    recognition.interimResults = true
    recognition.lang = 'en-IN' // Indian English for better Hindi-English support
    
    recognition.onstart = () => {
      setIsListening(true)
    }
    
    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const results = event.results
      let transcript = ''
      
      for (let i = 0; i < results.length; i++) {
        transcript += results[i][0].transcript
      }
      
      setInput(transcript)
      
      // If final result, process it
      if (results[results.length - 1].isFinal) {
        setIsListening(false)
        // Auto-submit after a short delay
        setTimeout(() => {
          if (transcript.trim()) {
            handleSubmit(transcript.trim())
          }
        }, 500)
      }
    }
    
    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error)
      setIsListening(false)
      
      // Show error message
      if (event.error === 'not-allowed') {
        addMessage({
          role: 'assistant',
          content: '🎤 Microphone access denied. Please allow microphone access in your browser settings.',
          type: 'text'
        })
      }
    }
    
    recognition.onend = () => {
      setIsListening(false)
    }
    
    recognitionRef.current = recognition
    recognition.start()
  }, [speechSupported])

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop()
      setIsListening(false)
    }
  }, [])

  const toggleListening = () => {
    if (isListening) {
      stopListening()
    } else {
      startListening()
    }
  }

  const addMessage = (message: Omit<Message, 'id' | 'timestamp'>) => {
    const newMessage: Message = {
      ...message,
      id: Date.now().toString(),
      timestamp: new Date()
    }
    setMessages(prev => [...prev, newMessage])
    return newMessage
  }

  const handleSubmit = async (text?: string) => {
    const messageText = text || input.trim()
    if (!messageText) return

    setInput('')
    setIsProcessing(true)

    // Add user message
    addMessage({ role: 'user', content: messageText, type: 'text' })

    // Process the message
    await processMessage(messageText)
    setIsProcessing(false)
  }

  const processMessage = async (text: string) => {
    // First, try to parse as an expense
    const parsedExpense = parseExpenseFromText(text)

    if (parsedExpense && parsedExpense.amount > 0) {
      // It's an expense entry
      setPendingExpense(parsedExpense)
      addMessage({
        role: 'assistant',
        content: `I detected an expense:\n\n**${formatParsedExpense(parsedExpense)}**\n\nConfirm to save or edit the details.`,
        type: 'expense',
        data: parsedExpense
      })
      return
    }

    // Check for weekly summary request
    if (/weekly summary|week review|this week/i.test(text)) {
      const summary = generateWeeklySummary(transactions)
      addMessage({
        role: 'assistant',
        content: summary,
        type: 'text'
      })
      return
    }

    // Try to process as a query
    const queryResult = processQuery(text, transactions)
    
    // Add helpful message if no data
    let message = queryResult.message
    if (transactions.length === 0) {
      message += "\n\n💡 Tip: Start by adding some expenses! Just type something like 'Paid 500 for lunch'"
    }
    
    addMessage({
      role: 'assistant',
      content: message,
      type: 'query_result',
      data: queryResult
    })
  }

  const confirmExpense = async () => {
    if (!pendingExpense) return

    setIsProcessing(true)
    try {
      await onAddExpense({
        userId,
        amount: pendingExpense.amount,
        category: pendingExpense.category,
        description: pendingExpense.description,
        merchant: pendingExpense.merchant,
        date: pendingExpense.date,
        type: 'expense'
      })

      addMessage({
        role: 'assistant',
        content: `✅ Saved! ₹${pendingExpense.amount.toLocaleString()} for ${pendingExpense.category} has been added to your expenses. +10 XP! 🎮`,
        type: 'text'
      })
      setPendingExpense(null)
    } catch (error) {
      addMessage({
        role: 'assistant',
        content: '❌ Failed to save expense. Please try again.',
        type: 'text'
      })
    }
    setIsProcessing(false)
  }

  const cancelExpense = () => {
    setPendingExpense(null)
    addMessage({
      role: 'assistant',
      content: 'Cancelled. What else can I help you with?',
      type: 'text'
    })
  }

  const renderQueryResult = (result: QueryResult) => {
    if (result.visualization === 'list' && result.data?.transactions) {
      return (
        <div className="mt-3 space-y-2">
          {result.data.transactions.slice(0, 5).map((tx: any, idx: number) => (
            <div key={idx} className="flex justify-between items-center p-2 bg-slate-700/50 rounded">
              <div>
                <p className="text-sm text-white">{tx.description || tx.category}</p>
                <p className="text-xs text-slate-400">
                  {new Date(tx.date || tx.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                </p>
              </div>
              <Badge className="bg-red-500/20 text-red-300">
                ₹{tx.amount.toLocaleString()}
              </Badge>
            </div>
          ))}
        </div>
      )
    }

    if (result.visualization === 'chart' && result.data?.breakdown) {
      return (
        <div className="mt-3 space-y-2">
          {(Array.isArray(result.data.breakdown) ? result.data.breakdown : Object.entries(result.data.breakdown))
            .slice(0, 5)
            .map(([cat, amount]: [string, any], idx: number) => (
              <div key={idx} className="flex items-center gap-2">
                <div className="flex-1">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-300">{cat.replace('_', ' ')}</span>
                    <span className="text-white">₹{Number(amount).toLocaleString()}</span>
                  </div>
                  <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-violet-500 to-cyan-500"
                      style={{ width: `${Math.min(100, (Number(amount) / (result.data.total || Number(amount))) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
        </div>
      )
    }

    return null
  }

  return (
    <Card className="bg-slate-800 border-slate-700 h-[600px] flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-slate-700 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center">
          <Bot className="w-5 h-5 text-white" />
        </div>
        <div>
          <h3 className="font-bold text-white">AI Expense Assistant</h3>
          <p className="text-xs text-slate-400">Chat or voice to log expenses</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          {speechSupported && (
            <Badge className="bg-violet-500/20 text-violet-300 text-xs">
              <Mic className="w-3 h-3 mr-1" />
              Voice
            </Badge>
          )}
          <Badge className="bg-green-500/20 text-green-400">Online</Badge>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        <div className="space-y-4">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] ${msg.role === 'user' ? 'order-2' : 'order-1'}`}>
                <div className={`p-3 rounded-lg ${
                  msg.role === 'user' 
                    ? 'bg-violet-600 text-white' 
                    : 'bg-slate-700 text-slate-100'
                }`}>
                  <p className="text-sm whitespace-pre-line">{msg.content}</p>
                  
                  {/* Query result visualization */}
                  {msg.type === 'query_result' && msg.data && renderQueryResult(msg.data)}
                  
                  {/* Expense confirmation buttons */}
                  {msg.type === 'expense' && pendingExpense && (
                    <div className="flex gap-2 mt-3">
                      <Button 
                        size="sm" 
                        className="bg-green-600 hover:bg-green-700"
                        onClick={confirmExpense}
                        disabled={isProcessing}
                      >
                        <Check className="w-4 h-4 mr-1" />
                        Confirm
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="border-slate-500"
                        onClick={cancelExpense}
                      >
                        <X className="w-4 h-4 mr-1" />
                        Cancel
                      </Button>
                    </div>
                  )}
                </div>
                <p className="text-[10px] text-slate-500 mt-1 px-1">
                  {msg.timestamp.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          ))}
          
          {isProcessing && (
            <div className="flex justify-start">
              <div className="bg-slate-700 p-3 rounded-lg">
                <Loader2 className="w-5 h-5 text-violet-400 animate-spin" />
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Quick Actions */}
      <div className="px-4 py-2 border-t border-slate-700/50">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {QUICK_ACTIONS.map((action, idx) => (
            <Button 
              key={idx}
              size="sm"
              variant="outline"
              className="border-slate-600 text-slate-300 whitespace-nowrap text-xs"
              onClick={() => handleSubmit(action.query)}
            >
              {action.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Input */}
      <div className="p-4 border-t border-slate-700">
        <div className="flex gap-2">
          {/* Voice Input Button */}
          {speechSupported && (
            <Button
              type="button"
              variant={isListening ? "default" : "outline"}
              size="icon"
              className={`flex-shrink-0 ${
                isListening 
                  ? 'bg-red-500 hover:bg-red-600 animate-pulse' 
                  : 'border-slate-600 text-slate-400 hover:text-white'
              }`}
              onClick={toggleListening}
              disabled={isProcessing}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </Button>
          )}
          
          <Input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSubmit()}
            placeholder={isListening ? "Listening..." : "Type an expense or ask a question..."}
            className={`bg-slate-700 border-slate-600 text-white ${isListening ? 'border-red-500' : ''}`}
            disabled={isProcessing}
          />
          <Button 
            onClick={() => handleSubmit()}
            disabled={!input.trim() || isProcessing}
            className="bg-violet-600 hover:bg-violet-700"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
        <p className="text-[10px] text-slate-500 mt-2 text-center">
          {isListening ? '🎤 Speak now...' : `Try: ${EXAMPLE_INPUTS[Math.floor(Date.now() / 10000) % EXAMPLE_INPUTS.length]}`}
        </p>
      </div>
    </Card>
  )
}
