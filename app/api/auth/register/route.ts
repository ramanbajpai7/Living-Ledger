import { connectToDatabase } from "@/lib/mongodb"
import { type NextRequest, NextResponse } from "next/server"
import bcrypt from "bcryptjs"

export async function POST(req: NextRequest) {
  try {
    const { db } = await connectToDatabase()
    const body = await req.json()

    const { username, email, password } = body

    if (!username || !email || !password) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters" },
        { status: 400 }
      )
    }

    // Check if user already exists
    const existingUser = await db.collection("users").findOne({ email })
    if (existingUser) {
      return NextResponse.json(
        { error: "Email already registered" },
        { status: 409 }
      )
    }

    // Check if username is taken
    const existingUsername = await db.collection("users").findOne({ username })
    if (existingUsername) {
      return NextResponse.json(
        { error: "Username already taken" },
        { status: 409 }
      )
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12)

    // Create user with initial stats
    const newUser = {
      email,
      username,
      password: hashedPassword,
      level: 1,
      experience: 0,
      gold: 100,
      health: 100,
      maxHealth: 100,
      avatarClass: "warrior",
      persona: null, // Will be set during onboarding
      archetype: null,
      streakDays: 0,
      lastActivityDate: null,
      skills: {
        budgeting: 0,
        saving: 0,
        investing: 0,
        debtManagement: 0,
        taxOptimization: 0
      },
      titles: ["newcomer"],
      settings: {
        notifications: true,
        darkMode: true,
        currency: "INR",
        language: "en"
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await db.collection("users").insertOne(newUser)

    return NextResponse.json(
      { 
        message: "User created successfully",
        userId: result.insertedId.toString()
      },
      { status: 201 }
    )
  } catch (error) {
    console.error("Registration error:", error)
    return NextResponse.json(
      { error: "Failed to create account" },
      { status: 500 }
    )
  }
}
