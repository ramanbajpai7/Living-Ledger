"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { PERSONA_QUIZ_QUESTIONS } from "@/lib/persona-config"
import type { UserPersona } from "@/lib/models"

interface PersonaQuizProps {
  onComplete: (persona: UserPersona) => void
  onBack: () => void
}

export default function PersonaQuiz({ onComplete, onBack }: PersonaQuizProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [personaScores, setPersonaScores] = useState<Record<UserPersona, number>>({
    salaried_starter: 0,
    family_manager: 0,
    debt_optimizer: 0,
    power_user: 0
  })

  const question = PERSONA_QUIZ_QUESTIONS[currentQuestion]
  const progress = ((currentQuestion + 1) / PERSONA_QUIZ_QUESTIONS.length) * 100

  const handleAnswer = (value: string, personas: string[]) => {
    // Update answers
    setAnswers({ ...answers, [question.id]: value })
    
    // Update persona scores
    const newScores = { ...personaScores }
    personas.forEach(p => {
      newScores[p as UserPersona] += 1
    })
    setPersonaScores(newScores)

    // Move to next question or complete
    if (currentQuestion < PERSONA_QUIZ_QUESTIONS.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
    } else {
      // Determine winning persona
      const winningPersona = Object.entries(newScores).reduce(
        (max, [persona, score]) => score > max.score ? { persona: persona as UserPersona, score } : max,
        { persona: 'salaried_starter' as UserPersona, score: 0 }
      ).persona
      onComplete(winningPersona)
    }
  }

  const handleBack = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1)
    } else {
      onBack()
    }
  }

  return (
    <div className="space-y-6">
      {/* Progress */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm text-slate-400">
          <span>Question {currentQuestion + 1} of {PERSONA_QUIZ_QUESTIONS.length}</span>
          <span>Discovering your financial persona...</span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      {/* Question */}
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-white mb-2">{question.question}</h2>
        <p className="text-slate-400">Select the option that best describes you</p>
      </div>

      {/* Options */}
      <div className="grid gap-3">
        {question.options.map((option) => (
          <Card
            key={option.value}
            className="bg-slate-700 border-slate-600 hover:border-violet-500 cursor-pointer transition-all hover:scale-[1.02]"
            onClick={() => handleAnswer(option.value, option.personas)}
          >
            <CardContent className="p-4 flex items-center">
              <span className="text-white font-medium">{option.label}</span>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Navigation */}
      <div className="flex justify-between pt-4">
        <Button
          variant="outline"
          onClick={handleBack}
          className="border-slate-600 text-slate-300"
        >
          Back
        </Button>
        <div className="flex gap-1">
          {PERSONA_QUIZ_QUESTIONS.map((_, idx) => (
            <div
              key={idx}
              className={`w-2 h-2 rounded-full ${
                idx === currentQuestion
                  ? 'bg-violet-500'
                  : idx < currentQuestion
                  ? 'bg-violet-300'
                  : 'bg-slate-600'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
