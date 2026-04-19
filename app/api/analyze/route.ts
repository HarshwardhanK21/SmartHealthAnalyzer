import { NextRequest, NextResponse } from "next/server"

// AWS Lambda-style handler structure for easy migration
// exports.handler = async (event) => { ... }

interface AnalyzeRequest {
  userId: string
  symptoms: string[]
  additionalNotes?: string
}

interface Disease {
  name: string
  probability: number
}

interface AnalyzeResponse {
  diseases: Disease[]
  severity: "Low" | "Moderate" | "High"
  advice: string
}

// Symptom-to-disease mapping (SageMaker-ready structure)
// TODO: Replace with AWS SageMaker endpoint call
// const sagemakerEndpoint = process.env.SAGEMAKER_ENDPOINT
// const client = new SageMakerRuntimeClient({ region: "us-east-1" })

const symptomDiseaseMapping: Record<string, { diseases: string[]; severityWeight: number }> = {
  fever: { diseases: ["Flu", "COVID-19", "Viral Fever", "Infection"], severityWeight: 2 },
  headache: { diseases: ["Migraine", "Tension Headache", "Flu", "Dehydration"], severityWeight: 1 },
  fatigue: { diseases: ["Flu", "Anemia", "Chronic Fatigue", "Depression"], severityWeight: 1 },
  cough: { diseases: ["Common Cold", "Flu", "COVID-19", "Bronchitis"], severityWeight: 1 },
  sore_throat: { diseases: ["Common Cold", "Strep Throat", "Flu", "Tonsillitis"], severityWeight: 1 },
  runny_nose: { diseases: ["Common Cold", "Allergies", "Flu", "Sinusitis"], severityWeight: 0.5 },
  body_aches: { diseases: ["Flu", "Viral Fever", "COVID-19", "Fibromyalgia"], severityWeight: 1.5 },
  chills: { diseases: ["Flu", "Fever", "Infection", "Hypothermia"], severityWeight: 1.5 },
  nausea: { diseases: ["Food Poisoning", "Gastritis", "Migraine", "Pregnancy"], severityWeight: 1 },
  vomiting: { diseases: ["Food Poisoning", "Gastritis", "Viral Infection", "Appendicitis"], severityWeight: 2 },
  diarrhea: { diseases: ["Food Poisoning", "IBS", "Viral Gastroenteritis", "Colitis"], severityWeight: 1.5 },
  stomach_pain: { diseases: ["Gastritis", "Appendicitis", "IBS", "Ulcer"], severityWeight: 1.5 },
  chest_pain: { diseases: ["Angina", "Heart Attack", "GERD", "Muscle Strain"], severityWeight: 3 },
  shortness_breath: { diseases: ["Asthma", "COVID-19", "Pneumonia", "Anxiety"], severityWeight: 2.5 },
  dizziness: { diseases: ["Vertigo", "Low Blood Pressure", "Dehydration", "Anemia"], severityWeight: 1.5 },
  loss_taste_smell: { diseases: ["COVID-19", "Sinus Infection", "Cold"], severityWeight: 2 },
  rash: { diseases: ["Allergic Reaction", "Eczema", "Psoriasis", "Viral Infection"], severityWeight: 1 },
  joint_pain: { diseases: ["Arthritis", "Flu", "Gout", "Lupus"], severityWeight: 1.5 },
  back_pain: { diseases: ["Muscle Strain", "Herniated Disc", "Kidney Stones", "Arthritis"], severityWeight: 1.5 },
  insomnia: { diseases: ["Anxiety", "Depression", "Sleep Apnea", "Stress"], severityWeight: 1 },
  anxiety: { diseases: ["Anxiety Disorder", "Panic Disorder", "Depression", "Stress"], severityWeight: 1 },
  congestion: { diseases: ["Common Cold", "Sinusitis", "Allergies", "Flu"], severityWeight: 0.5 },
  sneezing: { diseases: ["Allergies", "Common Cold", "Flu", "Sinusitis"], severityWeight: 0.5 },
  sweating: { diseases: ["Fever", "Hyperthyroidism", "Menopause", "Anxiety"], severityWeight: 1 },
}

// Severity-based advice (Rule-based system)
const severityAdvice = {
  Low: "Your symptoms suggest a minor condition. Rest, stay hydrated, and monitor your symptoms. Home care should be sufficient, but consult a doctor if symptoms persist for more than a week.",
  Moderate: "Your symptoms indicate a condition that may require medical attention. Consider scheduling an appointment with a healthcare provider within the next few days.",
  High: "Your symptoms suggest a potentially serious condition. Please seek immediate medical attention or visit an emergency room if symptoms are severe."
}

// Simulated ML inference function (SageMaker-ready)
async function predictDiseases(symptoms: string[]): Promise<AnalyzeResponse> {
  // TODO: Replace with actual SageMaker inference
  // const command = new InvokeEndpointCommand({
  //   EndpointName: sagemakerEndpoint,
  //   Body: JSON.stringify({ symptoms }),
  //   ContentType: "application/json"
  // })
  // const response = await client.send(command)

  // Aggregate disease probabilities
  const diseaseScores: Record<string, number> = {}
  let totalSeverityWeight = 0

  for (const symptom of symptoms) {
    const mapping = symptomDiseaseMapping[symptom]
    if (mapping) {
      totalSeverityWeight += mapping.severityWeight
      for (const disease of mapping.diseases) {
        diseaseScores[disease] = (diseaseScores[disease] || 0) + 1
      }
    }
  }

  // Calculate probabilities
  const maxScore = Math.max(...Object.values(diseaseScores))
  const diseases: Disease[] = Object.entries(diseaseScores)
    .map(([name, score]) => ({
      name,
      probability: Math.min(0.95, (score / maxScore) * 0.85 + Math.random() * 0.1)
    }))
    .sort((a, b) => b.probability - a.probability)
    .slice(0, 4)

  // Determine severity
  const avgSeverity = totalSeverityWeight / symptoms.length
  let severity: "Low" | "Moderate" | "High"
  
  if (avgSeverity < 1) {
    severity = "Low"
  } else if (avgSeverity < 2) {
    severity = "Moderate"
  } else {
    severity = "High"
  }

  return {
    diseases,
    severity,
    advice: severityAdvice[severity]
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: AnalyzeRequest = await request.json()
    
    if (!body.symptoms || body.symptoms.length === 0) {
      return NextResponse.json(
        { error: "No symptoms provided" },
        { status: 400 }
      )
    }

    const result = await predictDiseases(body.symptoms)
    
    return NextResponse.json(result)
  } catch (error) {
    console.error("Analysis error:", error)
    return NextResponse.json(
      { error: "Failed to analyze symptoms" },
      { status: 500 }
    )
  }
}
