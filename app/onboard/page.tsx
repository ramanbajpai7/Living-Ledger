"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import PersonaQuiz from "@/components/onboarding/PersonaQuiz"
import ArchetypeSelector from "@/components/onboarding/ArchetypeSelector"
import type { UserPersona, UserArchetype } from "@/lib/models"
import { PERSONA_CONFIG, ARCHETYPE_CONFIG, PERSONA_DEFAULT_GOALS } from "@/lib/persona-config"

type OnboardingStep = 'welcome' | 'basic_info' | 'persona_quiz' | 'archetype' | 'goals' | 'complete'

const STEPS: OnboardingStep[] = ['welcome', 'basic_info', 'persona_quiz', 'archetype', 'goals', 'complete']

export default function OnboardingPage() {
  const router = useRouter()
  const [step, setStep] = useState<OnboardingStep>('welcome')
  const [formData, setFormData] = useState({
    email: "",
    username: "",
    persona: "" as UserPersona | "",
    archetype: "" as UserArchetype | "",
    monthlyIncome: "",
    primaryGoals: [] as string[]
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const stepIndex = STEPS.indexOf(step)
  const progress = ((stepIndex + 1) / STEPS.length) * 100

  const handlePersonaComplete = (persona: UserPersona) => {
    setFormData({ ...formData, persona, primaryGoals: PERSONA_DEFAULT_GOALS[persona] })
    setStep('archetype')
  }

  const handleArchetypeSelect = (archetype: UserArchetype) => {
    setFormData({ ...formData, archetype })
    setStep('goals')
  }

  const handleSubmit = async () => {
    setLoading(true)
    setError("")

    try {
      const response = await fetch("/api/users/onboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email,
          username: formData.username,
          persona: formData.persona,
          archetype: formData.archetype,
          monthlyIncome: formData.monthlyIncome ? parseFloat(formData.monthlyIncome) : undefined,
          primaryGoals: formData.primaryGoals,
          avatarClass: formData.archetype // Map archetype to avatarClass for compatibility
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to create account")
      }

      localStorage.setItem("questwealth_userId", data.userId)
      setStep('complete')
      
      // Redirect after showing success
      setTimeout(() => {
        router.replace("/")
      }, 2000)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  const goBack = () => {
    const prevIndex = stepIndex - 1
    if (prevIndex >= 0) {
      setStep(STEPS[prevIndex])
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 flex items-center justify-center p-4">
      <Card className="w-full max-w-lg bg-slate-800 border-violet-500">
        <CardHeader className="text-center">
          <div className="mb-4">
            <Progress value={progress} className="h-2" />
          </div>
          <CardTitle className="text-2xl text-white">
            {step === 'welcome' && "⚔️ Welcome to QuestWealth"}
            {step === 'basic_info' && "📝 Create Your Account"}
            {step === 'persona_quiz' && "🔮 Discover Your Path"}
            {step === 'archetype' && "🎭 Choose Your Archetype"}
            {step === 'goals' && "🎯 Set Your Quest Objectives"}
            {step === 'complete' && "✨ Your Journey Begins!"}
          </CardTitle>
          <CardDescription className="text-slate-300">
            {step === 'welcome' && "Transform your finances into an epic adventure"}
            {step === 'basic_info' && "Let's start with the basics"}
            {step === 'persona_quiz' && "Answer a few questions to personalize your experience"}
            {step === 'archetype' && "Select the archetype that resonates with you"}
            {step === 'goals' && "What treasures do you seek?"}
            {step === 'complete' && "Preparing your financial realm..."}
          </CardDescription>
        </CardHeader>

        <CardContent>
          {/* Welcome Step */}
          {step === 'welcome' && (
            <div className="space-y-6 text-center">
              <div className="text-6xl mb-4">🏰</div>
              <p className="text-slate-300">
                In QuestWealth, your financial journey becomes an epic adventure. 
                Track spending, complete quests, defeat debt bosses, and build your wealth fortress.
              </p>
              <div className="grid grid-cols-2 gap-4 text-left mt-6">
                <div className="bg-slate-700 p-3 rounded-lg">
                  <span className="text-2xl">🗡️</span>
                  <p className="text-sm text-slate-300 mt-2">Complete daily quests</p>
                </div>
                <div className="bg-slate-700 p-3 rounded-lg">
                  <span className="text-2xl">👹</span>
                  <p className="text-sm text-slate-300 mt-2">Battle debt bosses</p>
                </div>
                <div className="bg-slate-700 p-3 rounded-lg">
                  <span className="text-2xl">👥</span>
                  <p className="text-sm text-slate-300 mt-2">Join savings guilds</p>
                </div>
                <div className="bg-slate-700 p-3 rounded-lg">
                  <span className="text-2xl">🔮</span>
                  <p className="text-sm text-slate-300 mt-2">Get Oracle guidance</p>
                </div>
              </div>
              <Button
                onClick={() => setStep('basic_info')}
                className="w-full bg-violet-600 hover:bg-violet-700 text-white mt-6"
              >
                Begin Your Quest
              </Button>
            </div>
          )}

          {/* Basic Info Step */}
          {step === 'basic_info' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-white">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="adventurer@questwealth.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                  className="bg-slate-700 border-slate-600 text-white"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="username" className="text-white">Adventurer Name</Label>
                <Input
                  id="username"
                  type="text"
                  placeholder="Your legendary name"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  required
                  className="bg-slate-700 border-slate-600 text-white"
                />
              </div>

              {error && <p className="text-red-400 text-sm">{error}</p>}

              <div className="flex justify-between pt-4">
                <Button
                  variant="outline"
                  onClick={goBack}
                  className="border-slate-600 text-slate-300"
                >
                  Back
                </Button>
                <Button
                  onClick={() => setStep('persona_quiz')}
                  disabled={!formData.email || !formData.username}
                  className="bg-violet-600 hover:bg-violet-700 text-white"
                >
                  Continue
                </Button>
              </div>
            </div>
          )}

          {/* Persona Quiz Step */}
          {step === 'persona_quiz' && (
            <PersonaQuiz
              onComplete={handlePersonaComplete}
              onBack={goBack}
            />
          )}

          {/* Archetype Selection Step */}
          {step === 'archetype' && (
            <ArchetypeSelector
              onSelect={handleArchetypeSelect}
              onBack={goBack}
              selectedArchetype={formData.archetype || undefined}
            />
          )}

          {/* Goals Step */}
          {step === 'goals' && (
            <div className="space-y-6">
              <div className="bg-slate-700 p-4 rounded-lg">
                <p className="text-sm text-slate-400 mb-2">Your detected persona:</p>
                <p className="text-white font-bold">
                  {formData.persona && PERSONA_CONFIG[formData.persona].welcomeMessage}
                </p>
              </div>

              <div className="space-y-2">
                <Label className="text-white">Monthly Income (Optional)</Label>
                <Input
                  type="number"
                  placeholder="₹50,000"
                  value={formData.monthlyIncome}
                  onChange={(e) => setFormData({ ...formData, monthlyIncome: e.target.value })}
                  className="bg-slate-700 border-slate-600 text-white"
                />
                <p className="text-xs text-slate-400">This helps us personalize your quests</p>
              </div>

              <div className="space-y-2">
                <Label className="text-white">Your Quest Objectives</Label>
                <div className="space-y-2">
                  {formData.primaryGoals.map((goal, idx) => (
                    <div key={idx} className="flex items-center gap-2 p-2 bg-slate-700 rounded">
                      <span className="text-amber-400">⭐</span>
                      <span className="text-slate-300 text-sm">{goal}</span>
                    </div>
                  ))}
                </div>
              </div>

              {error && <p className="text-red-400 text-sm">{error}</p>}

              <div className="flex justify-between pt-4">
                <Button
                  variant="outline"
                  onClick={goBack}
                  className="border-slate-600 text-slate-300"
                >
                  Back
                </Button>
                <Button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="bg-violet-600 hover:bg-violet-700 text-white"
                >
                  {loading ? "Creating Account..." : "Start Your Quest"}
                </Button>
              </div>
            </div>
          )}

          {/* Complete Step */}
          {step === 'complete' && (
            <div className="text-center space-y-6">
              <div className="text-6xl animate-bounce">🎉</div>
              <h3 className="text-xl font-bold text-white">Account Created!</h3>
              <p className="text-slate-300">
                Welcome, {formData.username}! Your financial adventure awaits.
              </p>
              <div className="flex items-center justify-center gap-2">
                <span className="text-2xl">{formData.archetype && ARCHETYPE_CONFIG[formData.archetype].icon}</span>
                <span className="text-white font-bold">
                  {formData.archetype && ARCHETYPE_CONFIG[formData.archetype].name}
                </span>
              </div>
              <p className="text-sm text-slate-400">Redirecting to your dashboard...</p>
            </div>
          )}

          {/* Quick Start Demo */}
          {(step === 'welcome' || step === 'basic_info') && (
            <div className="mt-6 p-4 bg-slate-700 rounded-lg">
              <p className="text-xs text-slate-300 mb-2">Quick Start (Demo User):</p>
              <Button
                type="button"
                variant="outline"
                className="w-full text-sm"
                onClick={() => {
                  localStorage.setItem("questwealth_userId", "694a795f2f306c9d4b93caeb")
                  router.replace("/")
                }}
              >
                Use Test Account
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
