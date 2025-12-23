import { connectToDatabase } from "@/lib/mongodb"
import type { Transaction, AdventureImpact } from "@/lib/models"
import { type NextRequest, NextResponse } from "next/server"
import { ObjectId } from "mongodb"
import { 
  narrativizeTransaction, 
  getMerchantNickname, 
  categorizeAdventureImpact,
  detectEmotionalContext 
} from "@/lib/utils/narrative-engine"

export async function GET(req: NextRequest) {
  try {
    const { db } = await connectToDatabase()
    const userId = req.nextUrl.searchParams.get("userId")
    const limit = Number.parseInt(req.nextUrl.searchParams.get("limit") || "10")

    if (!userId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 })
    }

    const transactions = await db
      .collection("transactions")
      .find({ userId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .toArray()

    return NextResponse.json(transactions)
  } catch (error) {
    console.error("Error fetching transactions:", error)
    return NextResponse.json({ error: "Failed to fetch transactions" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const { db } = await connectToDatabase()
    const body = await req.json()
    
    const createdAt = new Date()
    
    // Generate narrative data using the Living Ledger engine
    const narrativeData = narrativizeTransaction(
      body.amount,
      body.merchant,
      body.category,
      createdAt
    )

    const newTransaction: Transaction = {
      userId: body.userId,
      amount: body.amount,
      category: body.category,
      description: body.description,
      merchant: body.merchant,
      type: body.type || "expense",
      // Living Ledger narrative fields
      narrative: narrativeData.narrative,
      adventureImpact: narrativeData.adventureImpact,
      merchantNickname: narrativeData.merchantNickname,
      emotionalContext: narrativeData.emotionalContext,
      questContribution: body.questContribution,
      createdAt,
      updatedAt: createdAt,
    }

    const result = await db.collection("transactions").insertOne(newTransaction)

    // Update user streak if this is today's first transaction
    await updateUserStreak(db, body.userId)

    return NextResponse.json({ ...newTransaction, _id: result.insertedId }, { status: 201 })
  } catch (error) {
    console.error("Error creating transaction:", error)
    return NextResponse.json({ error: "Failed to create transaction" }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { db } = await connectToDatabase()
    const id = req.nextUrl.searchParams.get("id")

    if (!id) {
      return NextResponse.json({ error: "Transaction ID is required" }, { status: 400 })
    }

    const result = await db.collection("transactions").deleteOne({ _id: new ObjectId(id) })

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "Transaction not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting transaction:", error)
    return NextResponse.json({ error: "Failed to delete transaction" }, { status: 500 })
  }
}

// Helper to update user streak when they log a transaction
async function updateUserStreak(db: any, userId: string) {
  try {
    const user = await db.collection("users").findOne({ _id: new ObjectId(userId) })
    if (!user) return

    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    const lastActivity = user.lastActivityDate ? new Date(user.lastActivityDate) : null
    if (lastActivity) {
      lastActivity.setHours(0, 0, 0, 0)
    }

    let newStreakDays = user.streakDays || 0
    
    if (!lastActivity) {
      // First activity ever
      newStreakDays = 1
    } else {
      const daysDiff = Math.floor((today.getTime() - lastActivity.getTime()) / (1000 * 60 * 60 * 24))
      
      if (daysDiff === 0) {
        // Same day, no streak change
      } else if (daysDiff === 1) {
        // Consecutive day, increment streak
        newStreakDays += 1
      } else {
        // Streak broken, reset to 1
        newStreakDays = 1
      }
    }

    await db.collection("users").updateOne(
      { _id: new ObjectId(userId) },
      { 
        $set: { 
          streakDays: newStreakDays,
          lastActivityDate: new Date(),
          updatedAt: new Date()
        }
      }
    )
  } catch (error) {
    console.error("Error updating user streak:", error)
  }
}
