export const commonSymptoms = [
  { id: "fever", label: "Fever", category: "General" },
  { id: "headache", label: "Headache", category: "Head" },
  { id: "fatigue", label: "Fatigue", category: "General" },
  { id: "cough", label: "Cough", category: "Respiratory" },
  { id: "sore_throat", label: "Sore Throat", category: "Respiratory" },
  { id: "runny_nose", label: "Runny Nose", category: "Respiratory" },
  { id: "body_aches", label: "Body Aches", category: "General" },
  { id: "chills", label: "Chills", category: "General" },
  { id: "nausea", label: "Nausea", category: "Digestive" },
  { id: "vomiting", label: "Vomiting", category: "Digestive" },
  { id: "diarrhea", label: "Diarrhea", category: "Digestive" },
  { id: "stomach_pain", label: "Stomach Pain", category: "Digestive" },
  { id: "chest_pain", label: "Chest Pain", category: "Cardiovascular" },
  { id: "shortness_breath", label: "Shortness of Breath", category: "Respiratory" },
  { id: "dizziness", label: "Dizziness", category: "Neurological" },
  { id: "loss_taste_smell", label: "Loss of Taste/Smell", category: "Sensory" },
  { id: "rash", label: "Skin Rash", category: "Skin" },
  { id: "joint_pain", label: "Joint Pain", category: "Musculoskeletal" },
  { id: "back_pain", label: "Back Pain", category: "Musculoskeletal" },
  { id: "insomnia", label: "Difficulty Sleeping", category: "General" },
  { id: "anxiety", label: "Anxiety", category: "Mental Health" },
  { id: "congestion", label: "Nasal Congestion", category: "Respiratory" },
  { id: "sneezing", label: "Sneezing", category: "Respiratory" },
  { id: "sweating", label: "Excessive Sweating", category: "General" },
]

export const symptomCategories = [
  "General",
  "Head",
  "Respiratory",
  "Digestive",
  "Cardiovascular",
  "Neurological",
  "Sensory",
  "Skin",
  "Musculoskeletal",
  "Mental Health"
]

export type Symptom = typeof commonSymptoms[number]
