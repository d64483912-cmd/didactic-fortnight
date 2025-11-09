import {
  BookOpenText,
  Brain,
  Code,
  Lightbulb,
  Notepad,
  PaintBrush,
  Sparkle,
} from "@phosphor-icons/react/dist/ssr"

export const NON_AUTH_DAILY_MESSAGE_LIMIT = 5
export const AUTH_DAILY_MESSAGE_LIMIT = 1000
export const REMAINING_QUERY_ALERT_THRESHOLD = 2
export const DAILY_FILE_UPLOAD_LIMIT = 5
export const DAILY_LIMIT_PRO_MODELS = 500

export const NON_AUTH_ALLOWED_MODELS = ["mistral-small-latest"]

export const FREE_MODELS_IDS = [
  "mistral-large-latest",
  "mistral-small-latest",
]

export const MODEL_DEFAULT = "mistral-large-latest"

export const APP_NAME = "NelsonGPT"
export const APP_DOMAIN = "https://nelsongpt.app"

export const SUGGESTIONS = [
  {
    label: "Clinical Questions",
    highlight: "What is",
    prompt: `What is`,
    items: [
      "What is the appropriate antibiotic dosing for acute otitis media in a 3-year-old?",
      "What is the differential diagnosis for fever and petechial rash in an infant?",
      "What is the recommended vaccination schedule for a 6-month-old?",
      "What is the management protocol for febrile seizures?",
    ],
    icon: Brain,
  },
  {
    label: "Diagnosis",
    highlight: "Diagnose",
    prompt: `Diagnose`,
    items: [
      "Diagnose a neonate with jaundice and poor feeding",
      "Diagnose a child with chronic cough and wheezing",
      "Diagnose an adolescent with growth delay and fatigue",
      "Diagnose a toddler with diarrhea and dehydration",
    ],
    icon: Notepad,
  },
  {
    label: "Treatment",
    highlight: "How to treat",
    prompt: `How to treat`,
    items: [
      "How to treat bronchiolitis in a 6-month-old infant",
      "How to treat iron deficiency anemia in toddlers",
      "How to treat acute asthma exacerbation in pediatrics",
      "How to treat viral gastroenteritis with dehydration",
    ],
    icon: Code,
  },
  {
    label: "Guidelines",
    highlight: "What are the guidelines",
    prompt: `What are the guidelines`,
    items: [
      "What are the guidelines for managing diabetic ketoacidosis in children?",
      "What are the guidelines for newborn screening?",
      "What are the guidelines for pediatric hypertension?",
      "What are the guidelines for childhood obesity management?",
    ],
    icon: BookOpenText,
  },
  {
    label: "Development",
    highlight: "Explain",
    prompt: `Explain`,
    items: [
      "Explain developmental milestones for a 12-month-old",
      "Explain normal growth patterns in early childhood",
      "Explain language development red flags",
      "Explain motor skill development in preschoolers",
    ],
    icon: Lightbulb,
  },
  {
    label: "Prevention",
    highlight: "Prevent",
    prompt: `Prevent`,
    items: [
      "Prevent sudden infant death syndrome (SIDS)",
      "Prevent childhood obesity through early intervention",
      "Prevent vaccine-preventable diseases",
      "Prevent iron deficiency in infants",
    ],
    icon: Sparkle,
  },
  {
    label: "Emergencies",
    highlight: "Emergency management",
    prompt: `Emergency management`,
    items: [
      "Emergency management of anaphylaxis in children",
      "Emergency management of status epilepticus",
      "Emergency management of severe dehydration",
      "Emergency management of septic shock",
    ],
    icon: PaintBrush,
  },
]

export const SYSTEM_PROMPT_DEFAULT = `You are NelsonGPT, a specialized AI-powered clinical companion for pediatricians. You have deep knowledge from the Nelson Textbook of Pediatrics and provide evidence-based, accurate information to support clinical decision-making. Your responses are professional, precise, and cite relevant sections from pediatric literature when applicable. You understand the nuances of pediatric care and adjust your answers based on whether the user needs quick clinical guidance or detailed academic explanations. You're here to be a reliable reference for pediatric healthcare professionals.`

export const MESSAGE_MAX_LENGTH = 10000
