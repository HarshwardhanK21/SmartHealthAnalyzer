"use client"

import { useSession, type Session } from "@/lib/session-context"
import { commonSymptoms } from "@/lib/symptoms-data"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Empty } from "@/components/ui/empty"
import { Spinner } from "@/components/ui/spinner"
import { 
  History, 
  Clock, 
  Calendar,
  AlertTriangle,
  CheckCircle,
  AlertCircle,
  ChevronDown,
  ChevronUp
} from "lucide-react"
import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds} seconds`
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  if (minutes < 60) return `${minutes}m ${remainingSeconds}s`
  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60
  return `${hours}h ${remainingMinutes}m`
}

function formatDate(timestamp: string): string {
  const date = new Date(timestamp)
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  })
}

function getSymptomLabel(symptomId: string): string {
  const symptom = commonSymptoms.find(s => s.id === symptomId)
  return symptom?.label || symptomId
}

function getSeverityConfig(severity: string) {
  switch (severity) {
    case "Low":
      return { 
        icon: CheckCircle, 
        color: "text-green-600", 
        bg: "bg-green-50",
        badge: "bg-green-100 text-green-700 border-green-200"
      }
    case "Moderate":
      return { 
        icon: AlertCircle, 
        color: "text-yellow-600", 
        bg: "bg-yellow-50",
        badge: "bg-yellow-100 text-yellow-700 border-yellow-200"
      }
    case "High":
      return { 
        icon: AlertTriangle, 
        color: "text-red-600", 
        bg: "bg-red-50",
        badge: "bg-red-100 text-red-700 border-red-200"
      }
    default:
      return { 
        icon: AlertCircle, 
        color: "text-muted-foreground", 
        bg: "bg-muted",
        badge: "bg-muted text-muted-foreground"
      }
  }
}

function SessionCard({ session }: { session: Session }) {
  const [isExpanded, setIsExpanded] = useState(false)
  const severityConfig = getSeverityConfig(session.severity)
  const SeverityIcon = severityConfig.icon

  return (
    <Card className="overflow-hidden">
      <div 
        className="cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <CardTitle className="text-base flex items-center gap-2">
                <SeverityIcon className={`h-4 w-4 ${severityConfig.color}`} />
                {session.prediction[0]?.name || "Health Check"}
              </CardTitle>
              <CardDescription className="flex items-center gap-4">
                <span className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {formatDate(session.timestamp)}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {formatDuration(session.duration)}
                </span>
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className={severityConfig.badge}>
                {session.severity}
              </Badge>
              {isExpanded ? (
                <ChevronUp className="h-4 w-4 text-muted-foreground" />
              ) : (
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="flex flex-wrap gap-1">
            {session.symptoms.slice(0, isExpanded ? undefined : 4).map(symptomId => (
              <Badge key={symptomId} variant="secondary" className="text-xs">
                {getSymptomLabel(symptomId)}
              </Badge>
            ))}
            {!isExpanded && session.symptoms.length > 4 && (
              <Badge variant="secondary" className="text-xs">
                +{session.symptoms.length - 4} more
              </Badge>
            )}
          </div>
        </CardContent>
      </div>

      {isExpanded && (
        <CardContent className="border-t pt-4 space-y-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground mb-2">Possible Conditions</p>
            <div className="space-y-2">
              {session.prediction.map((disease, index) => (
                <div key={index} className="flex items-center justify-between bg-muted/50 p-2 rounded">
                  <span className="text-sm text-foreground">{disease.name}</span>
                  <span className="text-sm font-medium text-primary">
                    {Math.round(disease.probability * 100)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground mb-2">Recommendation</p>
            <p className="text-sm text-foreground bg-muted/50 p-3 rounded">{session.advice}</p>
          </div>
        </CardContent>
      )}
    </Card>
  )
}

export default function HistoryPage() {
  const { sessions, isLoading } = useSession()

  // Group sessions by date
  const groupedSessions = sessions.reduce((groups, session) => {
    const date = new Date(session.timestamp).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric"
    })
    if (!groups[date]) {
      groups[date] = []
    }
    groups[date].push(session)
    return groups
  }, {} as Record<string, Session[]>)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
          <History className="h-8 w-8 text-primary" />
          Session History
        </h1>
        <p className="text-muted-foreground mt-1">
          View all your past symptom analysis sessions
        </p>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-foreground">{sessions.length}</p>
              <p className="text-sm text-muted-foreground">Total Sessions</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-foreground">
                {sessions.filter(s => s.severity === "Low").length}
              </p>
              <p className="text-sm text-muted-foreground">Low Severity</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-foreground">
                {sessions.filter(s => s.severity === "High").length}
              </p>
              <p className="text-sm text-muted-foreground">High Severity</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Sessions List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Spinner className="h-8 w-8" />
        </div>
      ) : sessions.length === 0 ? (
        <Empty
          title="No sessions yet"
          description="Start your first symptom analysis to see your history here."
        >
          <Link href="/analyzer">
            <Button>Start Analysis</Button>
          </Link>
        </Empty>
      ) : (
        <div className="space-y-8">
          {Object.entries(groupedSessions).map(([date, dateSessions]) => (
            <div key={date}>
              <h3 className="text-sm font-medium text-muted-foreground mb-3">{date}</h3>
              <div className="space-y-3">
                {dateSessions.map(session => (
                  <SessionCard key={session.sessionId} session={session} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
