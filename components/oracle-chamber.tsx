"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { 
  Eye, Sparkles, MessageCircle, BookOpen, AlertTriangle, 
  TrendingUp, Lock, Send, Brain, Lightbulb
} from "lucide-react"
import { 
  generateOracleResponse, 
  generateInsights, 
  getUnlockedLessons,
  type FinancialInsight,
  type WisdomLesson,
  WISDOM_ARCHIVE
} from "@/lib/utils/oracle-ai"

interface OracleChamberProps {
  userId: string
  level: number
  transactions: any[]
  user: any
}

interface ChatMessage {
  role: 'user' | 'oracle'
  content: string
}

export default function OracleChamber({ userId, level, transactions, user }: OracleChamberProps) {
  const [activeTab, setActiveTab] = useState<'chat' | 'insights' | 'wisdom'>('chat')
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'oracle', content: 'Greetings, adventurer! I am the Financial Oracle. Ask me about saving, investing, taxes, or debt - and I shall illuminate your path to wealth.' }
  ])
  const [inputValue, setInputValue] = useState('')
  const [insights, setInsights] = useState<FinancialInsight[]>([])
  const [lessons, setLessons] = useState<WisdomLesson[]>([])
  const [selectedLesson, setSelectedLesson] = useState<WisdomLesson | null>(null)

  useEffect(() => {
    // Generate insights on mount
    if (transactions.length > 0 && user) {
      const generatedInsights = generateInsights(transactions, user, user.persona)
      setInsights(generatedInsights)
    }

    // Get unlocked lessons
    const unlockedLessons = getUnlockedLessons(level)
    setLessons(unlockedLessons)
  }, [transactions, user, level])

  const sendMessage = () => {
    if (!inputValue.trim()) return

    const userMessage: ChatMessage = { role: 'user', content: inputValue }
    setMessages(prev => [...prev, userMessage])

    // Generate Oracle response
    const response = generateOracleResponse(inputValue, { transactions, user })
    setTimeout(() => {
      setMessages(prev => [...prev, { role: 'oracle', content: response }])
    }, 500)

    setInputValue('')
  }

  const quickQuestions = [
    "How can I save more?",
    "Where should I invest?",
    "How to pay off debt?",
    "Tax saving tips?"
  ]

  const getInsightIcon = (type: FinancialInsight['type']) => {
    switch (type) {
      case 'warning': return <AlertTriangle className="w-5 h-5 text-amber-400" />
      case 'opportunity': return <Lightbulb className="w-5 h-5 text-cyan-400" />
      case 'achievement': return <Sparkles className="w-5 h-5 text-emerald-400" />
      case 'tip': return <Brain className="w-5 h-5 text-violet-400" />
      default: return <TrendingUp className="w-5 h-5 text-blue-400" />
    }
  }

  const getInsightBg = (type: FinancialInsight['type']) => {
    switch (type) {
      case 'warning': return 'from-amber-900/30 to-slate-800'
      case 'opportunity': return 'from-cyan-900/30 to-slate-800'
      case 'achievement': return 'from-emerald-900/30 to-slate-800'
      case 'tip': return 'from-violet-900/30 to-slate-800'
      default: return 'from-blue-900/30 to-slate-800'
    }
  }

  return (
    <div className="space-y-6">
      {/* Oracle Header */}
      <div className="flex items-center gap-4">
        <div className="relative">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-violet-600 to-purple-800 flex items-center justify-center">
            <Eye className="w-8 h-8 text-white" />
          </div>
          <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-cyan-500 rounded-full flex items-center justify-center animate-pulse">
            <Sparkles className="w-3 h-3 text-white" />
          </div>
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">The Financial Oracle</h1>
          <p className="text-slate-400">Your AI-powered guide to wealth</p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-2">
        {[
          { id: 'chat', label: 'Ask Oracle', icon: MessageCircle },
          { id: 'insights', label: 'Insights', icon: Lightbulb, badge: insights.length },
          { id: 'wisdom', label: 'Wisdom Archive', icon: BookOpen },
        ].map(tab => (
          <Button
            key={tab.id}
            variant={activeTab === tab.id ? 'default' : 'outline'}
            onClick={() => { setActiveTab(tab.id as any); setSelectedLesson(null) }}
            className={activeTab === tab.id ? 'bg-violet-600' : 'bg-slate-800 border-slate-700'}
          >
            <tab.icon className="w-4 h-4 mr-2" />
            {tab.label}
            {tab.badge && tab.badge > 0 && (
              <Badge className="ml-2 bg-red-500">{tab.badge}</Badge>
            )}
          </Button>
        ))}
      </div>

      {/* Chat Tab */}
      {activeTab === 'chat' && (
        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="pt-6">
            {/* Chat Messages */}
            <ScrollArea className="h-[400px] pr-4">
              <div className="space-y-4">
                {messages.map((msg, idx) => (
                  <div 
                    key={idx} 
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[80%] p-4 rounded-lg ${
                      msg.role === 'user' 
                        ? 'bg-violet-600 text-white' 
                        : 'bg-gradient-to-br from-slate-700 to-slate-800 text-white border border-violet-500/30'
                    }`}>
                      {msg.role === 'oracle' && (
                        <div className="flex items-center gap-2 mb-2">
                          <Eye className="w-4 h-4 text-violet-400" />
                          <span className="text-xs text-violet-400 font-bold">Oracle</span>
                        </div>
                      )}
                      <p className="text-sm whitespace-pre-line">{msg.content}</p>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>

            {/* Quick Questions */}
            <div className="flex flex-wrap gap-2 mt-4 mb-4">
              {quickQuestions.map((q, idx) => (
                <Button
                  key={idx}
                  size="sm"
                  variant="outline"
                  className="text-xs border-slate-600"
                  onClick={() => { setInputValue(q); sendMessage() }}
                >
                  {q}
                </Button>
              ))}
            </div>

            {/* Input */}
            <div className="flex gap-2">
              <Input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                placeholder="Ask the Oracle for guidance..."
                className="bg-slate-700 border-slate-600 text-white"
              />
              <Button onClick={sendMessage} className="bg-violet-600 hover:bg-violet-700">
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Insights Tab */}
      {activeTab === 'insights' && (
        <div className="space-y-4">
          {insights.length > 0 ? (
            insights.map((insight, idx) => (
              <Card key={idx} className={`bg-gradient-to-r ${getInsightBg(insight.type)} border-slate-700`}>
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-black/30 rounded-lg">
                      {getInsightIcon(insight.type)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xl">{insight.icon}</span>
                        <h3 className="font-bold text-white">{insight.title}</h3>
                        <Badge className={`text-xs ${
                          insight.priority === 'urgent' ? 'bg-red-500' :
                          insight.priority === 'high' ? 'bg-amber-500' :
                          insight.priority === 'medium' ? 'bg-blue-500' :
                          'bg-slate-600'
                        }`}>
                          {insight.priority}
                        </Badge>
                      </div>
                      <p className="text-sm text-slate-300 mb-3">{insight.message}</p>
                      {insight.actionable && insight.action && (
                        <Button size="sm" className="bg-violet-600 hover:bg-violet-700">
                          {insight.action}
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card className="bg-slate-800 border-slate-700">
              <CardContent className="py-12 text-center">
                <Lightbulb className="w-12 h-12 mx-auto mb-4 text-slate-600" />
                <p className="text-slate-400">No insights yet. Log more transactions to get personalized tips!</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Wisdom Archive Tab */}
      {activeTab === 'wisdom' && !selectedLesson && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {lessons.map((lesson) => (
            <Card 
              key={lesson.id}
              className={`cursor-pointer transition-all ${
                lesson.unlocked 
                  ? 'bg-slate-800 border-slate-700 hover:border-violet-500' 
                  : 'bg-slate-900 border-slate-800 opacity-60'
              }`}
              onClick={() => lesson.unlocked && setSelectedLesson(lesson)}
            >
              <CardContent className="pt-6">
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center text-2xl ${
                    lesson.unlocked ? 'bg-violet-600' : 'bg-slate-700'
                  }`}>
                    {lesson.unlocked ? lesson.icon : <Lock className="w-5 h-5 text-slate-500" />}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-white">{lesson.title}</h3>
                      <Badge className={`text-xs ${
                        lesson.category === 'basics' ? 'bg-green-600' :
                        lesson.category === 'investing' ? 'bg-blue-600' :
                        lesson.category === 'debt' ? 'bg-red-600' :
                        lesson.category === 'tax' ? 'bg-purple-600' :
                        'bg-amber-600'
                      }`}>
                        {lesson.category}
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-400">{lesson.description}</p>
                    {!lesson.unlocked && (
                      <p className="text-xs text-amber-400 mt-2">Unlocks at Level {lesson.level}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Selected Lesson View */}
      {activeTab === 'wisdom' && selectedLesson && (
        <Card className="bg-gradient-to-br from-violet-900/30 to-slate-800 border-violet-500">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{selectedLesson.icon}</span>
                <div>
                  <CardTitle className="text-white">{selectedLesson.title}</CardTitle>
                  <Badge className="mt-1">{selectedLesson.category}</Badge>
                </div>
              </div>
              <Button variant="outline" onClick={() => setSelectedLesson(null)}>
                ← Back
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="prose prose-invert max-w-none">
              <p className="text-slate-300 whitespace-pre-line">{selectedLesson.content}</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
