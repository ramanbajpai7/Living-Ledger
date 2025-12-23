import { connectToDatabase } from "@/lib/mongodb"
import type { Quest } from "@/lib/models"
import { type NextRequest, NextResponse } from "next/server"
import { ObjectId } from "mongodb"

export async function GET(req: NextRequest) {
  try {
    const { db } = await connectToDatabase()
    const userId = req.nextUrl.searchParams.get("userId")
    const status = req.nextUrl.searchParams.get("status")

    if (!userId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 })
    }

    const query: any = { userId }
    if (status) query.status = status

    const quests = await db.collection("quests").find(query).toArray()

    return NextResponse.json(quests)
  } catch (error) {
    console.error("Error fetching quests:", error)
    return NextResponse.json({ error: "Failed to fetch quests" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const { db } = await connectToDatabase()
    const body = await req.json()

    const newQuest: Quest = {
      userId: body.userId,
      title: body.title,
      description: body.description,
      type: body.type,
      status: "active",
      reward: body.reward,
      dueDate: new Date(body.dueDate),
      createdAt: new Date(),
    }

    const result = await db.collection("quests").insertOne(newQuest)

    return NextResponse.json({ ...newQuest, _id: result.insertedId }, { status: 201 })
  } catch (error) {
    console.error("Error creating quest:", error)
    return NextResponse.json({ error: "Failed to create quest" }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  try {
    const { db } = await connectToDatabase()
    const body = await req.json()
    const id = req.nextUrl.searchParams.get("id")

    if (!id) {
      return NextResponse.json({ error: "Quest ID is required" }, { status: 400 })
    }

    const updateData: any = {
      ...body,
      updatedAt: new Date(),
    }

    if (body.status === "completed") {
      updateData.completedAt = new Date()
    }

    const result = await db
      .collection("quests")
      .findOneAndUpdate({ _id: new ObjectId(id) }, { $set: updateData }, { returnDocument: "after" })

    if (!result.value) {
      return NextResponse.json({ error: "Quest not found" }, { status: 404 })
    }

    return NextResponse.json(result.value)
  } catch (error) {
    console.error("Error updating quest:", error)
    return NextResponse.json({ error: "Failed to update quest" }, { status: 500 })
  }
}
