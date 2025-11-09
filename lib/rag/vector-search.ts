/**
 * Vector Search and RAG utilities for NelsonGPT
 * Integrates with Supabase vector database for semantic search
 */

import { createClient } from "@/lib/supabase/server"

export interface MedicalDocument {
  id: string
  text: string
  source_dataset: string
  medical_specialty: string | null
  keywords: string | null
  book_title: string | null
  chapter_title: string | null
  page_number: number | null
  age_groups: string | null
  clinical_relevance_score: number | null
  similarity: number
}

export interface SearchOptions {
  matchThreshold?: number
  matchCount?: number
  filterSpecialty?: string | null
  filterAgeGroup?: string | null
}

/**
 * Generate embeddings for a given text using Mistral API
 * @param text - The text to generate embeddings for
 * @returns The embedding vector
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  const mistralApiKey = process.env.MISTRAL_API_KEY

  if (!mistralApiKey) {
    console.warn("MISTRAL_API_KEY not set, RAG functionality disabled")
    return []
  }

  try {
    const response = await fetch("https://api.mistral.ai/v1/embeddings", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${mistralApiKey}`,
      },
      body: JSON.stringify({
        model: "mistral-embed",
        input: [text],
      }),
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`Mistral embedding API error: ${error}`)
    }

    const data = await response.json()
    return data.data[0].embedding
  } catch (error) {
    console.error("Error generating embedding:", error)
    throw error
  }
}

/**
 * Search for similar medical documents using vector similarity
 * @param query - The search query
 * @param options - Search options
 * @returns Array of matching documents
 */
export async function searchMedicalDocuments(
  query: string,
  options: SearchOptions = {}
): Promise<MedicalDocument[]> {
  const supabase = await createClient()

  if (!supabase) {
    console.warn("Supabase not configured, RAG disabled")
    return []
  }

  try {
    // Generate embedding for the query
    const queryEmbedding = await generateEmbedding(query)

    if (!queryEmbedding || queryEmbedding.length === 0) {
      // Fallback to keyword search if embedding fails
      return await keywordSearch(query, options.matchCount || 5)
    }

    const {
      matchThreshold = 0.7,
      matchCount = 5,
      filterSpecialty = null,
      filterAgeGroup = null,
    } = options

    // Call the Supabase function for vector similarity search
    const { data, error } = await supabase.rpc("match_medical_documents", {
      query_embedding: queryEmbedding,
      match_threshold: matchThreshold,
      match_count: matchCount,
      filter_specialty: filterSpecialty,
      filter_age_group: filterAgeGroup,
    })

    if (error) {
      console.error("Error searching medical documents:", error)
      // Fallback to keyword search
      return await keywordSearch(query, matchCount)
    }

    return data || []
  } catch (error) {
    console.error("Error in searchMedicalDocuments:", error)
    // Fallback to keyword search
    return await keywordSearch(query, options.matchCount || 5)
  }
}

/**
 * Fallback keyword search when vector search is unavailable
 * @param query - The search query
 * @param limit - Maximum number of results
 * @returns Array of matching documents
 */
export async function keywordSearch(
  query: string,
  limit: number = 5
): Promise<MedicalDocument[]> {
  const supabase = await createClient()

  if (!supabase) {
    return []
  }

  try {
    const { data, error } = await supabase.rpc("search_medical_by_keywords", {
      search_keywords: query,
      match_count: limit,
    })

    if (error) {
      console.error("Error in keyword search:", error)
      return []
    }

    // Add a default similarity score for keyword matches
    return (
      data?.map((doc: any) => ({
        ...doc,
        similarity: 0.5, // Default similarity for keyword matches
      })) || []
    )
  } catch (error) {
    console.error("Error in keywordSearch:", error)
    return []
  }
}

/**
 * Get medical context for RAG with formatted citations
 * @param query - The user query
 * @param maxChunks - Maximum number of context chunks
 * @returns Formatted context string with citations
 */
export async function getMedicalContext(
  query: string,
  maxChunks: number = 5
): Promise<{ context: string; citations: string[] }> {
  const documents = await searchMedicalDocuments(query, {
    matchCount: maxChunks,
    matchThreshold: 0.7,
  })

  if (!documents || documents.length === 0) {
    return { context: "", citations: [] }
  }

  // Format context with citation markers
  const contextParts: string[] = []
  const citations: string[] = []

  documents.forEach((doc, index) => {
    const citationNum = index + 1
    const source = doc.book_title || "Nelson Textbook of Pediatrics"
    const chapter = doc.chapter_title
      ? ` - ${doc.chapter_title}`
      : doc.page_number
        ? ` - Page ${doc.page_number}`
        : ""

    // Add context with citation marker
    contextParts.push(`[${citationNum}] ${doc.text}`)

    // Add citation reference
    citations.push(
      `[${citationNum}] ${source}${chapter}${doc.medical_specialty ? ` (${doc.medical_specialty})` : ""}`
    )
  })

  const context = `# Relevant Medical Knowledge from Nelson Textbook of Pediatrics

${contextParts.join("\n\n")}

---
Sources: ${citations.join("; ")}
`

  return { context, citations }
}

/**
 * Get dataset statistics
 * @returns Statistics about the medical dataset
 */
export async function getDatasetStats() {
  const supabase = await createClient()

  if (!supabase) {
    return null
  }

  try {
    const { data, error } = await supabase.rpc("get_dataset_stats")

    if (error) {
      console.error("Error getting dataset stats:", error)
      return null
    }

    return data
  } catch (error) {
    console.error("Error in getDatasetStats:", error)
    return null
  }
}
