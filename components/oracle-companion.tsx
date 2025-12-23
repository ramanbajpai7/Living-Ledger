"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { MessageCircle, Sparkles, Brain, Zap } from "lucide-react"

interface Message {
  _id: string
  content: string
  isUser: boolean
  timestamp: string
}

interface OracleCompanionProps {
  userId: string
}

const oracleInsights = [
  {
    type: "Warning",
    message: "You're entering Entertainment District—your entertainment budget is at 85%",
    icon: Zap,
    color: "bg-yellow-900 border-yellow-700",
  },
  {
    type: "Insight",
    message: "Your investment in TechCorp has grown 23% this quarter—consider rebalancing",
    icon: Brain,
    color: "bg-blue-900 border-blue-700",
  },
  {
    type: "Opportunity",
    message: "Found a better rate for your savings account—you could save ₹1,200/year",
    icon: Sparkles,
    color: "bg-green-900 border-green-700",
  },
]

const wisdomArchives = [
  { title: "The Power of Compound Interest", level: 5 },
  { title: "Behavioral Finance: Beating Your Biases", level: 8 },
  { title: "Tax Optimization for Your Income", level: 12 },
]

export default function OracleCompanion({ userId }: OracleCompanionProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchMessages()
  }, [userId])

  const fetchMessages = async () => {
    try {
      const res = await fetch(`/api/oracle?userId=${userId}`)
      if (res.ok) {
        const data = await res.json()
        setMessages(data)
      }
    } catch (error) {
      console.error("Error fetching messages:", error)
    }
  }

  const handleSend = async () => {
    if (!input.trim()) return

    setLoading(true)
    try {
      // Save user message
      await fetch("/api/oracle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          content: input,
          isUser: true,
        }),
      })

      // Simulate oracle response
      setTimeout(async () => {
        await fetch("/api/oracle", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId,
            content: "Interesting question... Let me consult the ancient ledgers of finance.",
            isUser: false,
          }),
        })
        fetchMessages()
      }, 500)

      setInput("")
      fetchMessages()
    } catch (error) {
      console.error("Error sending message:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Chat Interface */}
      <div className="lg:col-span-2">
        <Card className="bg-slate-800 border-slate-700 flex flex-col h-[600px]">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400" />
              The Oracle
            </CardTitle>
            <CardDescription>Your AI financial companion</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto space-y-4 mb-4">
            {messages.length > 0 ? (
              messages.map((msg) => (
                <div key={msg._id} className={`flex ${msg.isUser ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-3 rounded-lg ${
                      msg.isUser ? "bg-violet-600 text-white" : "bg-slate-700 text-slate-200"
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))
            ) : (
              <div className="flex justify-start">
                <div className="max-w-xs lg:max-w-md px-4 py-3 rounded-lg bg-slate-700 text-slate-200">
                  Greetings, Adventurer. I sense your financial journey has begun. What wisdom do you seek?
                </div>
              </div>
            )}
          </CardContent>
          <div className="border-t border-slate-700 p-4 space-y-3">
            <div className="flex gap-2">
              <Input
                placeholder="Ask the Oracle..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSend()}
                className="bg-slate-700 border-slate-600 text-white"
                disabled={loading}
              />
              <Button onClick={handleSend} className="bg-violet-600 hover:bg-violet-700" disabled={loading}>
                <MessageCircle className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </Card>
      </div>

      {/* Oracle Insights & Learning */}
      <div className="space-y-4">
        {/* Proactive Insights */}
        <div>
          <h3 className="text-lg font-bold text-white mb-3">Proactive Insights</h3>
          {oracleInsights.map((insight, idx) => {
            const Icon = insight.icon
            return (
              <Card key={idx} className={`${insight.color} border mb-3`}>
                <CardContent className="pt-4">
                  <div className="flex gap-2 mb-2">
                    <Icon className="w-4 h-4 flex-shrink-0 mt-1" />
                    <Badge className="text-xs">{insight.type}</Badge>
                  </div>
                  <p className="text-sm text-white leading-relaxed">{insight.message}</p>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Wisdom Archives */}
        <div>
          <h3 className="text-lg font-bold text-white mb-3">Wisdom Archives</h3>
          <div className="space-y-2">
            {wisdomArchives.map((item, idx) => (
              <Button
                key={idx}
                variant="outline"
                className="w-full justify-start border-slate-700 text-slate-300 hover:bg-slate-800 bg-transparent"
              >
                <span className="text-xs">Lvl {item.level}</span>
                <span className="mx-2 text-slate-600">|</span>
                <span className="text-sm flex-1 text-left">{item.title}</span>
              </Button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
