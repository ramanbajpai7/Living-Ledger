import { connectToDatabase } from "@/lib/mongodb"
import type { Guild } from "@/lib/models"
import { type NextRequest, NextResponse } from "next/server"
import { ObjectId } from "mongodb"

export async function GET(req: NextRequest) {
  try {
    const { db } = await connectToDatabase()
    const userId = req.nextUrl.searchParams.get("userId")

    const query = userId ? { members: userId } : {}

    const guilds = await db.collection("guilds").find(query).toArray()

    return NextResponse.json(guilds)
  } catch (error) {
    console.error("Error fetching guilds:", error)
    return NextResponse.json({ error: "Failed to fetch guilds" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const { db } = await connectToDatabase()
    const body = await req.json()

    const newGuild: Guild = {
      name: body.name,
      description: body.description,
      leader: body.leader,
      members: [body.leader],
      goal: body.goal,
      totalSavings: 0,
      createdAt: new Date(),
    }

    const result = await db.collection("guilds").insertOne(newGuild)

    return NextResponse.json({ ...newGuild, _id: result.insertedId }, { status: 201 })
  } catch (error) {
    console.error("Error creating guild:", error)
    return NextResponse.json({ error: "Failed to create guild" }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  try {
    const { db } = await connectToDatabase()
    const body = await req.json()
    const id = req.nextUrl.searchParams.get("id")

    if (!id) {
      return NextResponse.json({ error: "Guild ID is required" }, { status: 400 })
    }

    const result = await db
      .collection("guilds")
      .findOneAndUpdate({ _id: new ObjectId(id) }, { $set: body }, { returnDocument: "after" })

    if (!result.value) {
      return NextResponse.json({ error: "Guild not found" }, { status: 404 })
    }

    return NextResponse.json(result.value)
  } catch (error) {
    console.error("Error updating guild:", error)
    return NextResponse.json({ error: "Failed to update guild" }, { status: 500 })
  }
}
