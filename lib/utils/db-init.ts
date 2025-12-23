import { connectToDatabase } from "@/lib/mongodb"

export async function initializeDatabase() {
  try {
    const { db } = await connectToDatabase()

    // Collections will be created automatically on first insert
    // But we can create them explicitly with proper validation
    const collections = await db.listCollections().toArray()
    const collectionNames = collections.map((c) => c.name)

    const requiredCollections = ["users", "transactions", "quests", "boss_battles", "guilds", "oracle_messages"]

    for (const collectionName of requiredCollections) {
      if (!collectionNames.includes(collectionName)) {
        await db.createCollection(collectionName)
        console.log(`✓ Created collection: ${collectionName}`)
      }
    }

    console.log("✓ Database initialization complete")
    return true
  } catch (error) {
    console.error("Failed to initialize database:", error)
    throw error
  }
}

export async function seedInitialData() {
  try {
    const { db } = await connectToDatabase()

    // Create default guilds if they don't exist
    const guildsCollection = db.collection("guilds")
    const existingGuilds = await guildsCollection.countDocuments()

    if (existingGuilds === 0) {
      const defaultGuilds = [
        {
          name: "First-Time Homebuyers",
          description: "United quest for that dream home",
          leader: "system",
          members: [],
          goal: "Save for down payment",
          totalSavings: 0,
          createdAt: new Date(),
        },
        {
          name: "Student Loan Warriors",
          description: "Defeating the debt hydra together",
          leader: "system",
          members: [],
          goal: "Eliminate student debt",
          totalSavings: 0,
          createdAt: new Date(),
        },
        {
          name: "FIRE Seekers",
          description: "Path to Financial Independence",
          leader: "system",
          members: [],
          goal: "Achieve financial independence",
          totalSavings: 0,
          createdAt: new Date(),
        },
      ]

      await guildsCollection.insertMany(defaultGuilds)
      console.log("✓ Seeded default guilds")
    }

    return true
  } catch (error) {
    console.error("Failed to seed database:", error)
    throw error
  }
}
