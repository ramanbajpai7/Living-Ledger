import { connectToDatabase } from "@/lib/mongodb"
import { type NextRequest, NextResponse } from "next/server"
import { parseExpenseFromText } from "@/lib/utils/expense-parser"
import { processQuery, generateWeeklySummary } from "@/lib/utils/query-processor"
import { ObjectId } from "mongodb"

export async function POST(req: NextRequest) {
  try {
    const { db } = await connectToDatabase()
    const body = await req.json()
    const { userId, message, action } = body

    if (!userId || !message) {
      return NextResponse.json(
        { error: "userId and message are required" },
        { status: 400 }
      )
    }

    // Get user's transactions for context
    const transactions = await db
      .collection("transactions")
      .find({ userId })
      .sort({ date: -1 })
      .limit(100)
      .toArray()

    // Process different actions
    if (action === "add_expense") {
      const expense = body.expense
      const newTransaction = {
        userId,
        amount: expense.amount,
        category: expense.category,
        description: expense.description,
        merchant: expense.merchant || "",
        date: new Date(expense.date),
        type: "expense",
        createdAt: new Date(),
      }

      const result = await db.collection("transactions").insertOne(newTransaction)

      // Award XP for logging expense
      await db.collection("users").updateOne(
        { _id: new ObjectId(userId) },
        { 
          $inc: { experience: 10, gold: 5 },
          $set: { lastActivityDate: new Date() }
        }
      )

      return NextResponse.json({
        success: true,
        transaction: { ...newTransaction, _id: result.insertedId },
        message: `Saved! +10 XP, +5 Gold`
      })
    }

    // Try to parse as expense
    const parsedExpense = parseExpenseFromText(message)
    if (parsedExpense && parsedExpense.amount > 0) {
      return NextResponse.json({
        type: "expense",
        data: parsedExpense,
        message: `Detected: ₹${parsedExpense.amount} for ${parsedExpense.category}`
      })
    }

    // Check for weekly summary
    if (/weekly summary|week review|this week/i.test(message)) {
      const summary = generateWeeklySummary(transactions)
      return NextResponse.json({
        type: "summary",
        message: summary
      })
    }

    // Process as query
    const queryResult = processQuery(message, transactions)
    return NextResponse.json({
      type: "query",
      data: queryResult.data,
      message: queryResult.message,
      visualization: queryResult.visualization
    })

  } catch (error) {
    console.error("AI Chat error:", error)
    return NextResponse.json(
      { error: "Failed to process message" },
      { status: 500 }
    )
  }
}
