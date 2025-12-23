import { connectToDatabase } from "@/lib/mongodb"
import { type NextRequest, NextResponse } from "next/server"
import type { UserPersona, UserArchetype } from "@/lib/models"
import { DEFAULT_USER_SETTINGS, DEFAULT_USER_SKILLS, ARCHETYPE_CONFIG } from "@/lib/persona-config"

interface OnboardingData {
  email: string
  username: string
  avatarClass?: string
  persona: UserPersona
  archetype: UserArchetype
  monthlyIncome?: number
  primaryGoals: string[]
}

export async function POST(req: NextRequest) {
  try {
    const { db } = await connectToDatabase()
    const body = (await req.json()) as OnboardingData

    // Validate input
    if (!body.email || !body.username || !body.persona || !body.archetype) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Check if user already exists
    const existingUser = await db.collection("users").findOne({ email: body.email })
    if (existingUser) {
      return NextResponse.json({ error: "User already exists" }, { status: 409 })
    }

    // Apply archetype bonus skill
    const skills = { ...DEFAULT_USER_SKILLS }
    const archetypeConfig = ARCHETYPE_CONFIG[body.archetype]
    if (archetypeConfig?.bonusSkill) {
      skills[archetypeConfig.bonusSkill as keyof typeof skills] = 1
    }

    // Create new user with persona data
    const newUser = {
      email: body.email,
      username: body.username,
      level: 1,
      experience: 0,
      gold: 500,
      health: 100,
      maxHealth: 100,
      avatarClass: body.archetype, // Use archetype as avatar class
      // New persona fields
      persona: body.persona,
      archetype: body.archetype,
      monthlyIncome: body.monthlyIncome,
      primaryGoals: body.primaryGoals || [],
      streakDays: 0,
      lastActivityDate: new Date(),
      skills,
      titles: ["Newcomer"],
      settings: DEFAULT_USER_SETTINGS,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await db.collection("users").insertOne(newUser)

    // Create initial quests based on persona
    const initialQuests = getInitialQuestsForPersona(body.persona, result.insertedId.toString())
    if (initialQuests.length > 0) {
      await db.collection("quests").insertMany(initialQuests)
    }

    return NextResponse.json({
      success: true,
      userId: result.insertedId.toString(),
      user: { ...newUser, _id: result.insertedId.toString() },
    })
  } catch (error) {
    console.error("Error during onboarding:", error)
    return NextResponse.json({ error: "Failed to onboard user" }, { status: 500 })
  }
}

// Generate initial quests based on user persona
function getInitialQuestsForPersona(persona: UserPersona, userId: string) {
  const now = new Date()
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000)
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
  
  const questTemplates: Record<UserPersona, any[]> = {
    salaried_starter: [
      {
        userId,
        title: "Track Your First Expense",
        description: "Log any expense to begin your journey",
        type: "daily",
        status: "active",
        reward: { gold: 50, experience: 25 },
        dueDate: tomorrow,
        createdAt: now
      },
      {
        userId,
        title: "No-Impulse Day",
        description: "Avoid any impulse purchases for 24 hours",
        type: "daily",
        status: "active",
        reward: { gold: 100, experience: 50 },
        dueDate: tomorrow,
        createdAt: now
      }
    ],
    family_manager: [
      {
        userId,
        title: "Family Budget Review",
        description: "Review all shared expenses for the week",
        type: "weekly",
        status: "active",
        reward: { gold: 200, experience: 100 },
        dueDate: nextWeek,
        createdAt: now
      }
    ],
    debt_optimizer: [
      {
        userId,
        title: "Defeat the Interest Boss",
        description: "Make a payment above minimum on any debt",
        type: "weekly",
        status: "active",
        reward: { gold: 300, experience: 150 },
        dueDate: nextWeek,
        createdAt: now
      }
    ],
    power_user: [
      {
        userId,
        title: "Analytics Deep Dive",
        description: "Review all spending categories for the month",
        type: "weekly",
        status: "active",
        reward: { gold: 250, experience: 125 },
        dueDate: nextWeek,
        createdAt: now
      }
    ]
  }
  
  return questTemplates[persona] || []
}
