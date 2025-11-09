import { openproviders } from "@/lib/openproviders"
import { ModelConfig } from "../types"

// NelsonGPT specialized models for pediatric care
const mistralModels: ModelConfig[] = [
  {
    id: "mistral-large-latest",
    name: "Academic Mode",
    provider: "Mistral",
    providerId: "mistral",
    baseProviderId: "mistral",
    modelFamily: "NelsonGPT",
    description: "Detailed academic explanations with full context from Nelson's Textbook of Pediatrics. Ideal for in-depth study, research, and comprehensive understanding of pediatric conditions.",
    tags: ["academic", "detailed", "comprehensive"],
    contextWindow: 128000,
    inputCost: 2.0,
    outputCost: 6.0,
    priceUnit: "per 1M tokens",
    vision: false,
    tools: true,
    audio: false,
    reasoning: true,
    openSource: false,
    speed: "Medium",
    intelligence: "High",
    website: "https://mistral.ai",
    apiDocs: "https://docs.mistral.ai/models",
    modelPage: "https://mistral.ai/news/mistral-large/",
    releasedAt: "2024-02-26",
    icon: "mistral",
    apiSdk: (apiKey?: string) =>
      openproviders("mistral-large-latest", undefined, apiKey),
  },
  {
    id: "mistral-small-latest",
    name: "Clinical Mode",
    provider: "Mistral",
    providerId: "mistral",
    baseProviderId: "mistral",
    modelFamily: "NelsonGPT",
    description: "Quick clinical guidance for on-the-go decision-making. Concise, actionable answers for busy pediatricians who need rapid reference during patient care.",
    tags: ["clinical", "quick", "concise"],
    contextWindow: 32768,
    inputCost: 0.2,
    outputCost: 0.6,
    priceUnit: "per 1M tokens",
    vision: false,
    tools: true,
    audio: false,
    reasoning: false,
    openSource: false,
    speed: "Fast",
    intelligence: "Medium",
    website: "https://mistral.ai",
    apiDocs: "https://docs.mistral.ai/models",
    icon: "mistral",
    apiSdk: (apiKey?: string) =>
      openproviders("mistral-small-latest", undefined, apiKey),
  },
]

export { mistralModels }
