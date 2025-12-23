import NextAuth from "next-auth"
import GoogleProvider from "next-auth/providers/google"
import CredentialsProvider from "next-auth/providers/credentials"
import { connectToDatabase } from "@/lib/mongodb"
import bcrypt from "bcryptjs"

export const { handlers, signIn, signOut, auth } = NextAuth({
  // Remove adapter when using JWT strategy to avoid conflicts
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    }),
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        try {
          const { db } = await connectToDatabase()
          const user = await db.collection("users").findOne({ 
            email: credentials.email 
          })

          if (!user || !user.password) {
            return null
          }

          const isValid = await bcrypt.compare(
            credentials.password as string, 
            user.password
          )

          if (!isValid) {
            return null
          }

          return {
            id: user._id.toString(),
            email: user.email,
            name: user.username,
            image: user.avatar,
          }
        } catch (error) {
          console.error("Auth error:", error)
          return null
        }
      }
    })
  ],
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
    error: "/login",
    newUser: "/onboard",
  },
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        try {
          const { db } = await connectToDatabase()
          const existingUser = await db.collection("users").findOne({ 
            email: user.email 
          })
          
          if (!existingUser) {
            // Create new user from Google
            const newUser = {
              email: user.email,
              username: user.name || user.email?.split('@')[0],
              avatar: user.image,
              level: 1,
              experience: 0,
              gold: 100,
              health: 100,
              maxHealth: 100,
              avatarClass: "warrior",
              persona: null,
              archetype: null,
              streakDays: 0,
              titles: ["newcomer"],
              skills: {
                budgeting: 0,
                saving: 0,
                investing: 0,
                debtManagement: 0,
                taxOptimization: 0
              },
              settings: {
                notifications: true,
                darkMode: true,
                currency: "INR",
                language: "en"
              },
              createdAt: new Date(),
              updatedAt: new Date(),
            }
            await db.collection("users").insertOne(newUser)
          }
        } catch (error) {
          console.error("Error in signIn callback:", error)
          return false
        }
      }
      return true
    },
    async jwt({ token, user, account }) {
      if (user) {
        token.userId = user.id
      }
      if (account?.provider === "google" && token.email) {
        try {
          const { db } = await connectToDatabase()
          const existingUser = await db.collection("users").findOne({ 
            email: token.email 
          })
          
          if (existingUser) {
            token.userId = existingUser._id.toString()
            token.isOnboarded = existingUser.persona ? true : false
          } else {
            token.isNewUser = true
          }
        } catch (error) {
          console.error("Error in jwt callback:", error)
        }
      }
      return token
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.userId as string
        session.user.isNewUser = token.isNewUser as boolean
        session.user.isOnboarded = token.isOnboarded as boolean
      }
      return session
    },
    async redirect({ url, baseUrl }) {
      // After sign in, redirect to home (dashboard is at /)
      if (url === baseUrl || url === `${baseUrl}/` || url === `${baseUrl}/dashboard`) {
        return baseUrl
      }
      // Handle relative URLs
      if (url.startsWith("/")) {
        // Replace /dashboard with /
        if (url === "/dashboard") {
          return baseUrl
        }
        return `${baseUrl}${url}`
      }
      // Allow callbacks to same origin
      if (new URL(url).origin === baseUrl) {
        return url
      }
      return baseUrl
    }
  },
  debug: process.env.NODE_ENV === "development",
})
