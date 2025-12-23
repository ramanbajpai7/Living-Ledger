"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

interface OnboardingDialogProps {
  onComplete: (userId: string) => void
}

const avatarClasses = [
  { id: "warrior", label: "Warrior", description: "Strong and courageous" },
  { id: "rogue", label: "Rogue", description: "Quick and clever" },
  { id: "mage", label: "Mage", description: "Wise and strategic" },
  { id: "ranger", label: "Ranger", description: "Focused and disciplined" },
]

export default function OnboardingDialog({ onComplete }: OnboardingDialogProps) {
  const [step, setStep] = useState(1)
  const [email, setEmail] = useState("")
  const [username, setUsername] = useState("")
  const [selectedClass, setSelectedClass] = useState("warrior")
  const [loading, setLoading] = useState(false)

  const handleCreate = async () => {
    if (!email || !username) {
      alert("Please fill in all fields")
      return
    }

    setLoading(true)
    try {
      const res = await fetch("/api/users/onboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          username,
          avatarClass: selectedClass,
        }),
      })

      if (res.ok) {
        const data = await res.json()
        localStorage.setItem("questwealth_userId", data.userId)
        onComplete(data.userId)
      } else {
        const error = await res.json()
        alert(error.error || "Failed to create account")
      }
    } catch (error) {
      console.error("Error:", error)
      alert("Error creating account")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <Card className="w-full max-w-md bg-slate-800 border-violet-500">
        <CardHeader>
          <CardTitle className="text-white">Welcome to QuestWealth</CardTitle>
          <CardDescription>Begin your financial adventure</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {step === 1 ? (
            <>
              <div>
                <label className="text-white text-sm font-medium mb-2 block">Email</label>
                <Input
                  type="email"
                  placeholder="adventurer@questwealth.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-slate-700 border-slate-600 text-white"
                />
              </div>
              <div>
                <label className="text-white text-sm font-medium mb-2 block">Username</label>
                <Input
                  placeholder="Your adventurer name"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="bg-slate-700 border-slate-600 text-white"
                />
              </div>
              <Button
                onClick={() => setStep(2)}
                disabled={!email || !username}
                className="w-full bg-violet-600 hover:bg-violet-700"
              >
                Next
              </Button>
            </>
          ) : (
            <>
              <div>
                <label className="text-white text-sm font-medium mb-3 block">Choose Your Class</label>
                <div className="space-y-2">
                  {avatarClasses.map((cls) => (
                    <button
                      key={cls.id}
                      onClick={() => setSelectedClass(cls.id)}
                      className={`w-full p-3 rounded-lg border-2 transition text-left ${
                        selectedClass === cls.id
                          ? "border-violet-500 bg-slate-700"
                          : "border-slate-600 bg-slate-800 hover:border-slate-500"
                      }`}
                    >
                      <p className="text-white font-medium">{cls.label}</p>
                      <p className="text-slate-400 text-sm">{cls.description}</p>
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <Button onClick={() => setStep(1)} variant="outline" className="flex-1 border-slate-600">
                  Back
                </Button>
                <Button onClick={handleCreate} disabled={loading} className="flex-1 bg-violet-600 hover:bg-violet-700">
                  {loading ? "Creating..." : "Create Account"}
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
