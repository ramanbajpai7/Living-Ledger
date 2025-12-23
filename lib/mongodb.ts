import { MongoClient } from "mongodb"

const MONGODB_URI = process.env.MONGODB_URI

if (!MONGODB_URI) {
  throw new Error("MONGODB_URI environment variable is not set")
}

let cachedClient: MongoClient | null = null
let cachedDb: any = null

export async function connectToDatabase() {
  if (cachedClient && cachedDb) {
    return { client: cachedClient, db: cachedDb }
  }

  try {
    const client = new MongoClient(MONGODB_URI as string)
    await client.connect()

    const db = client.db("questwealth")

    // Create indexes
    const usersCollection = db.collection("users")
    const transactionsCollection = db.collection("transactions")
    const questsCollection = db.collection("quests")
    const guildsCollection = db.collection("guilds")

    await usersCollection.createIndex({ email: 1 }, { unique: true })
    await transactionsCollection.createIndex({ userId: 1, createdAt: -1 })
    await questsCollection.createIndex({ userId: 1, status: 1 })
    await guildsCollection.createIndex({ name: 1 }, { unique: true })

    cachedClient = client
    cachedDb = db

    return { client, db }
  } catch (error) {
    console.error("Failed to connect to MongoDB:", error)
    throw error
  }
}

export async function closeDatabase() {
  if (cachedClient) {
    await cachedClient.close()
    cachedClient = null
    cachedDb = null
  }
}
