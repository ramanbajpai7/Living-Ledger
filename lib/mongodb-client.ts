import { MongoClient } from "mongodb"

const uri = process.env.DATABASE_URL || ""
const options = {}

let client: MongoClient
let clientPromise: Promise<MongoClient>

// Only initialize if DATABASE_URL is set (not during build)
if (uri) {
  if (process.env.NODE_ENV === "development") {
    // In development, use a global variable so the value
    // is preserved across module reloads caused by HMR
    let globalWithMongo = global as typeof globalThis & {
      _mongoClientPromise?: Promise<MongoClient>
    }

    if (!globalWithMongo._mongoClientPromise) {
      client = new MongoClient(uri, options)
      globalWithMongo._mongoClientPromise = client.connect()
    }
    clientPromise = globalWithMongo._mongoClientPromise
  } else {
    // In production, create a new client for each request
    client = new MongoClient(uri, options)
    clientPromise = client.connect()
  }
} else {
  // Return a dummy promise during build time
  clientPromise = Promise.resolve(null as unknown as MongoClient)
}

export default clientPromise
