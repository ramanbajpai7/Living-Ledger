"use client"

import { useCallback, useState, useEffect } from "react"

interface User {
  _id: string
  username: string
  level: number
  experience: number
  gold: number
  health: number
  maxHealth: number
  avatarClass: string
}

interface Transaction {
  _id: string
  userId: string
  amount: number
  category: string
  description: string
  merchant: string
  type: "expense" | "income"
  createdAt: string
}

interface Quest {
  _id: string
  userId: string
  title: string
  description: string
  type: "daily" | "weekly" | "epic"
  status: "active" | "completed" | "failed"
  reward: { gold: number; experience: number }
  dueDate: string
}

export function useQuestWealth(userId: string | null) {
  const [user, setUser] = useState<User | null>(null)
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [quests, setQuests] = useState<Quest[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!userId) return
    fetchUserData()
    fetchTransactions()
    fetchQuests()
  }, [userId])

  const fetchUserData = useCallback(async () => {
    if (!userId) return
    try {
      const res = await fetch(`/api/users?id=${userId}`)
      if (res.ok) {
        setUser(await res.json())
      }
    } catch (error) {
      console.error("Error fetching user:", error)
    }
  }, [userId])

  const fetchTransactions = useCallback(async () => {
    if (!userId) return
    try {
      const res = await fetch(`/api/transactions?userId=${userId}`)
      if (res.ok) {
        setTransactions(await res.json())
      }
    } catch (error) {
      console.error("Error fetching transactions:", error)
    }
  }, [userId])

  const fetchQuests = useCallback(async () => {
    if (!userId) return
    try {
      const res = await fetch(`/api/quests?userId=${userId}`)
      if (res.ok) {
        setQuests(await res.json())
      }
    } catch (error) {
      console.error("Error fetching quests:", error)
    } finally {
      setLoading(false)
    }
  }, [userId])

  const addTransaction = useCallback(
    async (transaction: Omit<Transaction, "_id" | "userId" | "createdAt">) => {
      if (!userId) return
      try {
        const res = await fetch("/api/transactions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...transaction, userId }),
        })
        if (res.ok) {
          await fetchTransactions()
        }
      } catch (error) {
        console.error("Error adding transaction:", error)
      }
    },
    [userId, fetchTransactions],
  )

  const completeQuest = useCallback(
    async (questId: string) => {
      try {
        const res = await fetch(`/api/quests?id=${questId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "completed" }),
        })
        if (res.ok) {
          await fetchQuests()
          if (user) {
            const quest = quests.find((q) => q._id === questId)
            if (quest) {
              setUser({
                ...user,
                gold: user.gold + quest.reward.gold,
                experience: user.experience + quest.reward.experience,
              })
            }
          }
        }
      } catch (error) {
        console.error("Error completing quest:", error)
      }
    },
    [user, quests, fetchQuests],
  )

  return {
    user,
    transactions,
    quests,
    loading,
    addTransaction,
    completeQuest,
    refetch: () => {
      fetchUserData()
      fetchTransactions()
      fetchQuests()
    },
  }
}
