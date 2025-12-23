import { connectToDatabase } from "@/lib/mongodb"
import { type NextRequest, NextResponse } from "next/server"
import { ObjectId } from "mongodb"

export async function GET(req: NextRequest) {
  try {
    const { db } = await connectToDatabase()
    const userId = req.nextUrl.searchParams.get("userId")

    if (!userId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 })
    }

    const transactionsCollection = db.collection("transactions")
    const questsCollection = db.collection("quests")
    const usersCollection = db.collection("users")

    // Get user data
    const user = await usersCollection.findOne({ _id: new ObjectId(userId) })

    // Get transactions stats
    const transactions = await transactionsCollection.find({ userId }).toArray()
    const totalExpense = transactions.filter((t) => t.type === "expense").reduce((sum, t) => sum + t.amount, 0)
    const totalIncome = transactions.filter((t) => t.type === "income").reduce((sum, t) => sum + t.amount, 0)

    // Get quest stats
    const activeQuests = await questsCollection.countDocuments({ userId, status: "active" })
    const completedQuests = await questsCollection.countDocuments({ userId, status: "completed" })

    // Calculate category breakdown
    const categoryStats = await transactionsCollection
      .aggregate([
        { $match: { userId, type: "expense" } },
        { $group: { _id: "$category", total: { $sum: "$amount" } } },
      ])
      .toArray()

    return NextResponse.json({
      user: {
        level: user?.level || 1,
        experience: user?.experience || 0,
        gold: user?.gold || 500,
        health: user?.health || 100,
        maxHealth: user?.maxHealth || 100,
      },
      financials: {
        totalIncome,
        totalExpense,
        savingsRate: totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0,
        netBalance: totalIncome - totalExpense,
      },
      quests: {
        active: activeQuests,
        completed: completedQuests,
      },
      categories: categoryStats,
      transactionCount: transactions.length,
    })
  } catch (error) {
    console.error("Error fetching dashboard stats:", error)
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 })
  }
}
