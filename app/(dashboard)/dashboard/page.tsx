"use client"

import Link from "next/link"
import { useAuth } from "@/lib/auth-context"
import { useSession } from "@/lib/session-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { 
  Activity, 
  Clock, 
  Stethoscope, 
  TrendingUp,
  ArrowRight,
  AlertCircle
} from "lucide-react"

function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  return `${minutes}m ${remainingSeconds}s`
}

export default function DashboardPage() {
  const { user } = useAuth()
  const { totalSessions, lastSessionDuration, totalSymptomChecks, sessions } = useSession()

  const recentSessions = sessions.slice(0, 3)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">
          Welcome back, {user?.name?.split(" ")[0] || "User"}
        </h1>
        <p className="text-muted-foreground mt-1">
          {"Here's an overview of your health activity"}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Sessions
            </CardTitle>
            <Activity className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{totalSessions}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Health check sessions completed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Last Session
            </CardTitle>
            <Clock className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {lastSessionDuration ? formatDuration(lastSessionDuration) : "N/A"}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Duration of last analysis
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Symptoms Checked
            </CardTitle>
            <Stethoscope className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{totalSymptomChecks}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Total symptoms analyzed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Health Score
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">Good</div>
            <p className="text-xs text-muted-foreground mt-1">
              Based on recent activity
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Stethoscope className="h-5 w-5 text-primary" />
              Start Symptom Analysis
            </CardTitle>
            <CardDescription>
              Describe your symptoms and get AI-powered health insights
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/analyzer">
              <Button className="w-full sm:w-auto">
                Analyze Symptoms
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Your latest health check sessions</CardDescription>
          </CardHeader>
          <CardContent>
            {recentSessions.length > 0 ? (
              <div className="space-y-3">
                {recentSessions.map((session) => (
                  <div 
                    key={session.sessionId} 
                    className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                  >
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {session.symptoms.slice(0, 2).join(", ")}
                        {session.symptoms.length > 2 && ` +${session.symptoms.length - 2} more`}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(session.timestamp).toLocaleDateString()}
                      </p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                      session.severity === "Low" 
                        ? "bg-green-100 text-green-700" 
                        : session.severity === "Moderate"
                        ? "bg-yellow-100 text-yellow-700"
                        : "bg-red-100 text-red-700"
                    }`}>
                      {session.severity}
                    </span>
                  </div>
                ))}
                <Link href="/history">
                  <Button variant="ghost" className="w-full mt-2">
                    View All History
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="text-center py-6">
                <p className="text-muted-foreground text-sm">No sessions yet</p>
                <Link href="/analyzer">
                  <Button variant="outline" className="mt-3">
                    Start Your First Analysis
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Disclaimer */}
      <Card className="border-amber-200 bg-amber-50">
        <CardContent className="flex items-start gap-3 pt-6">
          <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-amber-800">Important Disclaimer</p>
            <p className="text-sm text-amber-700 mt-1">
              This system provides preliminary health insights and is not a substitute for professional medical advice. Always consult a healthcare provider for medical concerns.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
