import { connectToDatabase } from "@/lib/mongodb"
import type { BossBattle } from "@/lib/models"
import { type NextRequest, NextResponse } from "next/server"
import { ObjectId } from "mongodb"

export async function GET(req: NextRequest) {
  try {
    const { db } = await connectToDatabase()
    const userId = req.nextUrl.searchParams.get("userId")

    if (!userId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 })
    }

    const battles = await db.collection("boss_battles").find({ userId }).sort({ createdAt: -1 }).toArray()

    return NextResponse.json(battles)
  } catch (error) {
    console.error("Error fetching boss battles:", error)
    return NextResponse.json({ error: "Failed to fetch boss battles" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const { db } = await connectToDatabase()
    const body = await req.json()

    const newBattle: BossBattle = {
      userId: body.userId,
      bossName: body.bossName,
      bossType: body.bossType,
      health: body.health,
      maxHealth: body.health,
      status: "active",
      potions: body.potions || 5,
      createdAt: new Date(),
    }

    const result = await db.collection("boss_battles").insertOne(newBattle)

    return NextResponse.json({ ...newBattle, _id: result.insertedId }, { status: 201 })
  } catch (error) {
    console.error("Error creating boss battle:", error)
    return NextResponse.json({ error: "Failed to create boss battle" }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  try {
    const { db } = await connectToDatabase()
    const body = await req.json()
    const id = req.nextUrl.searchParams.get("id")

    if (!id) {
      return NextResponse.json({ error: "Battle ID is required" }, { status: 400 })
    }

    const updateData: any = body

    if (body.status && body.status !== "active") {
      updateData.completedAt = new Date()
    }

    const result = await db
      .collection("boss_battles")
      .findOneAndUpdate({ _id: new ObjectId(id) }, { $set: updateData }, { returnDocument: "after" })

    if (!result.value) {
      return NextResponse.json({ error: "Battle not found" }, { status: 404 })
    }

    return NextResponse.json(result.value)
  } catch (error) {
    console.error("Error updating boss battle:", error)
    return NextResponse.json({ error: "Failed to update boss battle" }, { status: 500 })
  }
}
