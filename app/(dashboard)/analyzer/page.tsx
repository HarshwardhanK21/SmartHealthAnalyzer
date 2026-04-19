"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { useSession, type Session } from "@/lib/session-context"
import { commonSymptoms, symptomCategories } from "@/lib/symptoms-data"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Spinner } from "@/components/ui/spinner"
import { 
  Stethoscope, 
  Send, 
  AlertTriangle, 
  CheckCircle, 
  AlertCircle,
  X,
  MessageSquare
} from "lucide-react"

interface PredictionResult {
  diseases: { name: string; probability: number }[]
  severity: "Low" | "Moderate" | "High"
  advice: string
}

export default function AnalyzerPage() {
  const { user } = useAuth()
  const { startSession, endSession, currentSessionStart } = useSession()
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([])
  const [additionalNotes, setAdditionalNotes] = useState("")
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [result, setResult] = useState<PredictionResult | null>(null)
  const [activeCategory, setActiveCategory] = useState<string | null>(null)

  useEffect(() => {
    if (!currentSessionStart) {
      startSession()
    }
  }, [currentSessionStart, startSession])

  const toggleSymptom = (symptomId: string) => {
    setSelectedSymptoms(prev => 
      prev.includes(symptomId) 
        ? prev.filter(id => id !== symptomId)
        : [...prev, symptomId]
    )
    setResult(null)
  }

  const handleAnalyze = async () => {
    if (selectedSymptoms.length === 0) return

    setIsAnalyzing(true)
    setResult(null)

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user?.userId,
          symptoms: selectedSymptoms,
          additionalNotes
        })
      })

      if (response.ok) {
        const data: PredictionResult = await response.json()
        setResult(data)

        // Save session
        await endSession({
          symptoms: selectedSymptoms,
          prediction: data.diseases,
          severity: data.severity,
          advice: data.advice
        })
      }
    } catch (error) {
      console.error("Analysis failed:", error)
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleReset = () => {
    setSelectedSymptoms([])
    setAdditionalNotes("")
    setResult(null)
    startSession()
  }

  const filteredSymptoms = activeCategory 
    ? commonSymptoms.filter(s => s.category === activeCategory)
    : commonSymptoms

  const getSeverityConfig = (severity: string) => {
    switch (severity) {
      case "Low":
        return { 
          icon: CheckCircle, 
          color: "text-green-600", 
          bg: "bg-green-50 border-green-200",
          badge: "bg-green-100 text-green-700"
        }
      case "Moderate":
        return { 
          icon: AlertCircle, 
          color: "text-yellow-600", 
          bg: "bg-yellow-50 border-yellow-200",
          badge: "bg-yellow-100 text-yellow-700"
        }
      case "High":
        return { 
          icon: AlertTriangle, 
          color: "text-red-600", 
          bg: "bg-red-50 border-red-200",
          badge: "bg-red-100 text-red-700"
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
          <Stethoscope className="h-8 w-8 text-primary" />
          Symptom Analyzer
        </h1>
        <p className="text-muted-foreground mt-1">
          Select your symptoms or describe them below for AI-powered analysis
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Symptom Selection */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Select Symptoms</CardTitle>
              <CardDescription>
                Choose all symptoms you are experiencing
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Category Filter */}
              <div className="flex flex-wrap gap-2">
                <Button
                  variant={activeCategory === null ? "default" : "outline"}
                  size="sm"
                  onClick={() => setActiveCategory(null)}
                >
                  All
                </Button>
                {symptomCategories.map(category => (
                  <Button
                    key={category}
                    variant={activeCategory === category ? "default" : "outline"}
                    size="sm"
                    onClick={() => setActiveCategory(category)}
                  >
                    {category}
                  </Button>
                ))}
              </div>

              {/* Symptoms Grid */}
              <div className="flex flex-wrap gap-2">
                {filteredSymptoms.map(symptom => (
                  <Badge
                    key={symptom.id}
                    variant={selectedSymptoms.includes(symptom.id) ? "default" : "outline"}
                    className={`cursor-pointer py-2 px-3 text-sm transition-all ${
                      selectedSymptoms.includes(symptom.id) 
                        ? "bg-primary text-primary-foreground hover:bg-primary/90" 
                        : "hover:bg-secondary"
                    }`}
                    onClick={() => toggleSymptom(symptom.id)}
                  >
                    {symptom.label}
                    {selectedSymptoms.includes(symptom.id) && (
                      <X className="ml-1 h-3 w-3" />
                    )}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Additional Notes */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Additional Notes
              </CardTitle>
              <CardDescription>
                Describe any other symptoms or provide more context (NLP-ready input)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="E.g., I've had a mild headache for 2 days, feeling tired, slight fever in the evenings..."
                value={additionalNotes}
                onChange={(e) => setAdditionalNotes(e.target.value)}
                rows={4}
                className="resize-none"
              />
            </CardContent>
          </Card>
        </div>

        {/* Selected Symptoms & Analysis */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Selected Symptoms</CardTitle>
              <CardDescription>
                {selectedSymptoms.length} symptom{selectedSymptoms.length !== 1 ? "s" : ""} selected
              </CardDescription>
            </CardHeader>
            <CardContent>
              {selectedSymptoms.length > 0 ? (
                <div className="space-y-2">
                  {selectedSymptoms.map(id => {
                    const symptom = commonSymptoms.find(s => s.id === id)
                    return symptom ? (
                      <div 
                        key={id}
                        className="flex items-center justify-between p-2 bg-muted/50 rounded-lg"
                      >
                        <span className="text-sm text-foreground">{symptom.label}</span>
                        <button 
                          onClick={() => toggleSymptom(id)}
                          className="text-muted-foreground hover:text-foreground"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : null
                  })}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No symptoms selected
                </p>
              )}

              <div className="mt-4 space-y-2">
                <Button 
                  className="w-full" 
                  disabled={selectedSymptoms.length === 0 || isAnalyzing}
                  onClick={handleAnalyze}
                >
                  {isAnalyzing ? (
                    <>
                      <Spinner className="mr-2" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Send className="mr-2 h-4 w-4" />
                      Analyze Symptoms
                    </>
                  )}
                </Button>
                {result && (
                  <Button variant="outline" className="w-full" onClick={handleReset}>
                    Start New Analysis
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Results */}
          {result && (
            <Card className={getSeverityConfig(result.severity).bg}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {(() => {
                    const config = getSeverityConfig(result.severity)
                    const Icon = config.icon
                    return <Icon className={`h-5 w-5 ${config.color}`} />
                  })()}
                  Analysis Results
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-2">Severity Level</p>
                  <Badge className={getSeverityConfig(result.severity).badge}>
                    {result.severity}
                  </Badge>
                </div>

                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-2">Possible Conditions</p>
                  <div className="space-y-2">
                    {result.diseases.map((disease, index) => (
                      <div key={index} className="flex items-center justify-between">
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
                  <p className="text-sm text-foreground">{result.advice}</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Disclaimer */}
      <Card className="border-amber-200 bg-amber-50">
        <CardContent className="flex items-start gap-3 pt-6">
          <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <p className="text-sm text-amber-700">
            <span className="font-medium">Important:</span> This analysis provides preliminary health insights only and is not a substitute for professional medical advice. Please consult a healthcare provider for proper diagnosis and treatment.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
