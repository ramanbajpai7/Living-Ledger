"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { signOut } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Menu, Zap, LogOut, Settings, User } from "lucide-react"

interface NavigationProps {
  currentTab: string
  setCurrentTab: (tab: string) => void
}

export default function Navigation({ currentTab, setCurrentTab }: NavigationProps) {
  const [isOpen, setIsOpen] = useState(false)
  const router = useRouter()

  const handleLogout = async () => {
    // Clear localStorage
    localStorage.removeItem("questwealth_userId")
    // Sign out from NextAuth
    await signOut({ redirect: false })
    // Redirect to login
    router.push("/login")
  }

  const handleSettings = () => {
    setIsOpen(false)
    router.push("/settings")
  }

  const handleProfile = () => {
    setIsOpen(false)
    router.push("/profile")
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-slate-950 border-b border-violet-500 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-4 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-violet-500 to-cyan-400 rounded-lg flex items-center justify-center">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-xl font-bold text-white hidden sm:block">QuestWealth</h1>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-2">
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-slate-300 hover:text-white hover:bg-slate-800"
            onClick={handleSettings}
          >
            <Settings className="w-4 h-4 mr-2" />
            Settings
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-slate-300 hover:text-white hover:bg-slate-800"
            onClick={handleProfile}
          >
            <User className="w-4 h-4 mr-2" />
            Profile
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            className="border-violet-500 text-violet-400 bg-transparent hover:bg-violet-500/20"
            onClick={handleLogout}
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>

        {/* Mobile Menu */}
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild className="md:hidden">
            <Button variant="ghost" size="icon">
              <Menu className="w-5 h-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="bg-slate-900 border-violet-500">
            <div className="space-y-4 mt-8">
              <Button 
                variant="ghost" 
                className="w-full justify-start text-slate-300 hover:text-white"
                onClick={handleSettings}
              >
                <Settings className="w-4 h-4 mr-2" />
                Settings
              </Button>
              <Button 
                variant="ghost" 
                className="w-full justify-start text-slate-300 hover:text-white"
                onClick={handleProfile}
              >
                <User className="w-4 h-4 mr-2" />
                Profile
              </Button>
              <Button 
                variant="ghost" 
                className="w-full justify-start text-red-400 hover:text-red-300 hover:bg-red-500/10"
                onClick={handleLogout}
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </nav>
  )
}
