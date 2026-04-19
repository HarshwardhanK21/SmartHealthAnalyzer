"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { useAuth } from "./auth-context"

// Types for DynamoDB integration
export interface Session {
  sessionId: string
  userId: string
  symptoms: string[]
  prediction: { name: string; probability: number }[]
  severity: "Low" | "Moderate" | "High"
  advice: string
  duration: number
  timestamp: string
}

interface SessionContextType {
  sessions: Session[]
  currentSessionStart: Date | null
  isLoading: boolean
  startSession: () => void
  endSession: (data: Omit<Session, "sessionId" | "userId" | "duration" | "timestamp">) => Promise<Session>
  fetchHistory: () => Promise<void>
  totalSessions: number
  lastSessionDuration: number | null
  totalSymptomChecks: number
}

const SessionContext = createContext<SessionContextType | undefined>(undefined)

export function SessionProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [sessions, setSessions] = useState<Session[]>([])
  const [currentSessionStart, setCurrentSessionStart] = useState<Date | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (user) {
      fetchHistory()
    } else {
      setSessions([])
    }
  }, [user])

  const fetchHistory = async () => {
    if (!user) return
    
    setIsLoading(true)
    try {
      const response = await fetch(`/api/history?userId=${user.userId}`)
      if (response.ok) {
        const data = await response.json()
        setSessions(data.sessions || [])
      }
    } catch (error) {
      console.error("Failed to fetch history:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const startSession = () => {
    setCurrentSessionStart(new Date())
  }

  const endSession = async (data: Omit<Session, "sessionId" | "userId" | "duration" | "timestamp">) => {
    if (!user || !currentSessionStart) {
      throw new Error("No active session or user")
    }

    const duration = Math.floor((Date.now() - currentSessionStart.getTime()) / 1000)
    
    const session: Session = {
      sessionId: `session_${Date.now()}`,
      userId: user.userId,
      ...data,
      duration,
      timestamp: new Date().toISOString()
    }

    try {
      const response = await fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(session)
      })

      if (response.ok) {
        setSessions(prev => [session, ...prev])
      }
    } catch (error) {
      console.error("Failed to save session:", error)
    }

    setCurrentSessionStart(null)
    return session
  }

  const totalSessions = sessions.length
  const lastSessionDuration = sessions.length > 0 ? sessions[0].duration : null
  const totalSymptomChecks = sessions.reduce((acc, s) => acc + s.symptoms.length, 0)

  return (
    <SessionContext.Provider value={{
      sessions,
      currentSessionStart,
      isLoading,
      startSession,
      endSession,
      fetchHistory,
      totalSessions,
      lastSessionDuration,
      totalSymptomChecks
    }}>
      {children}
    </SessionContext.Provider>
  )
}

export function useSession() {
  const context = useContext(SessionContext)
  if (context === undefined) {
    throw new Error("useSession must be used within a SessionProvider")
  }
  return context
}
