import { connectToDatabase } from "@/lib/mongodb"
import type { OracleMessage } from "@/lib/models"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(req: NextRequest) {
  try {
    const { db } = await connectToDatabase()
    const userId = req.nextUrl.searchParams.get("userId")
    const limit = Number.parseInt(req.nextUrl.searchParams.get("limit") || "20")

    if (!userId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 })
    }

    const messages = await db
      .collection("oracle_messages")
      .find({ userId })
      .sort({ timestamp: -1 })
      .limit(limit)
      .toArray()

    return NextResponse.json(messages.reverse())
  } catch (error) {
    console.error("Error fetching oracle messages:", error)
    return NextResponse.json({ error: "Failed to fetch oracle messages" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const { db } = await connectToDatabase()
    const body = await req.json()

    const newMessage: OracleMessage = {
      userId: body.userId,
      content: body.content,
      isUser: body.isUser,
      timestamp: new Date(),
    }

    const result = await db.collection("oracle_messages").insertOne(newMessage)

    return NextResponse.json({ ...newMessage, _id: result.insertedId }, { status: 201 })
  } catch (error) {
    console.error("Error creating oracle message:", error)
    return NextResponse.json({ error: "Failed to create oracle message" }, { status: 500 })
  }
}
