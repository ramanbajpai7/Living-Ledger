import "next-auth"

declare module "next-auth" {
  interface Session {
    user: {
      id: string
      email: string
      name?: string
      image?: string
      isNewUser?: boolean
      isOnboarded?: boolean
    }
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    userId?: string
    isNewUser?: boolean
    isOnboarded?: boolean
  }
}
