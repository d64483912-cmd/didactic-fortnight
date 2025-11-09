/**
 * Script to generate embeddings for Nelson Textbook chunks
 * Run with: npx tsx scripts/generate-embeddings.ts
 * 
 * Prerequisites:
 * 1. Install tsx: npm install -D tsx
 * 2. Set MISTRAL_API_KEY in .env.local
 * 3. Set Supabase credentials in .env.local
 */

import { createClient } from "@supabase/supabase-js"
import * as dotenv from "dotenv"
import * as path from "path"

// Load environment variables
dotenv.config({ path: path.resolve(process.cwd(), ".env.local") })

const MISTRAL_API_KEY = process.env.MISTRAL_API_KEY
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const SUPABASE_SERVICE_ROLE = process.env.SUPABASE_SERVICE_ROLE

const BATCH_SIZE = 10 // Process 10 chunks at a time
const DELAY_MS = 1000 // 1 second delay between batches to avoid rate limits

if (!MISTRAL_API_KEY || !SUPABASE_URL || !SUPABASE_SERVICE_ROLE) {
  console.error("❌ Missing required environment variables:")
  console.error(
    "   - MISTRAL_API_KEY:",
    MISTRAL_API_KEY ? "✓" : "✗ (required)"
  )
  console.error("   - SUPABASE_URL:", SUPABASE_URL ? "✓" : "✗ (required)")
  console.error(
    "   - SUPABASE_SERVICE_ROLE:",
    SUPABASE_SERVICE_ROLE ? "✓" : "✗ (required)"
  )
  process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE)

/**
 * Generate embedding for text using Mistral API
 */
async function generateEmbedding(text: string): Promise<number[]> {
  const response = await fetch("https://api.mistral.ai/v1/embeddings", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${MISTRAL_API_KEY}`,
    },
    body: JSON.stringify({
      model: "mistral-embed",
      input: [text],
    }),
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`Mistral API error: ${error}`)
  }

  const data = await response.json()
  return data.data[0].embedding
}

/**
 * Process a batch of chunks
 */
async function processBatch(
  chunks: any[],
  startIndex: number,
  totalChunks: number
) {
  console.log(
    `\n📦 Processing batch ${Math.floor(startIndex / BATCH_SIZE) + 1}...`
  )

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i]
    const currentIndex = startIndex + i + 1

    try {
      console.log(
        `   [${currentIndex}/${totalChunks}] Generating embedding for chunk ${chunk.id.substring(0, 8)}...`
      )

      // Generate embedding
      const embedding = await generateEmbedding(chunk.text)

      // Update the database
      const { error } = await supabase
        .from("godzilla_medical_dataset")
        .update({ embedding })
        .eq("id", chunk.id)

      if (error) {
        console.error(`   ❌ Error updating chunk ${chunk.id}:`, error.message)
      } else {
        console.log(`   ✓ Successfully processed chunk ${chunk.id}`)
      }
    } catch (error: any) {
      console.error(
        `   ❌ Error processing chunk ${chunk.id}:`,
        error.message
      )
    }
  }
}

/**
 * Main function
 */
async function main() {
  console.log("🚀 Starting embedding generation for Nelson Textbook chunks\n")
  console.log("=" .repeat(70))

  // Get total count
  const { count, error: countError } = await supabase
    .from("godzilla_medical_dataset")
    .select("*", { count: "exact", head: true })

  if (countError) {
    console.error("❌ Error getting total count:", countError.message)
    process.exit(1)
  }

  console.log(`📊 Total chunks in database: ${count}`)

  // Get count of chunks without embeddings
  const { count: missingCount, error: missingError } = await supabase
    .from("godzilla_medical_dataset")
    .select("*", { count: "exact", head: true })
    .is("embedding", null)

  if (missingError) {
    console.error("❌ Error getting missing count:", missingError.message)
    process.exit(1)
  }

  console.log(`⏳ Chunks needing embeddings: ${missingCount}`)
  console.log(`✓ Chunks already processed: ${(count || 0) - (missingCount || 0)}`)

  if (missingCount === 0) {
    console.log("\n🎉 All chunks already have embeddings!")
    return
  }

  console.log(`\n📝 Processing in batches of ${BATCH_SIZE}`)
  console.log(`⏱️  Delay between batches: ${DELAY_MS}ms`)
  console.log("=" .repeat(70))

  const totalBatches = Math.ceil((missingCount || 0) / BATCH_SIZE)
  let processedCount = 0

  // Process in batches
  for (let batchNum = 0; batchNum < totalBatches; batchNum++) {
    // Fetch next batch of chunks without embeddings
    const { data: chunks, error } = await supabase
      .from("godzilla_medical_dataset")
      .select("id, text")
      .is("embedding", null)
      .limit(BATCH_SIZE)

    if (error) {
      console.error("❌ Error fetching chunks:", error.message)
      break
    }

    if (!chunks || chunks.length === 0) {
      console.log("\n✓ No more chunks to process")
      break
    }

    await processBatch(chunks, processedCount, missingCount || 0)
    processedCount += chunks.length

    // Progress update
    const progress = ((processedCount / (missingCount || 1)) * 100).toFixed(1)
    console.log(
      `\n📈 Progress: ${processedCount}/${missingCount} (${progress}%)`
    )

    // Delay between batches (except for the last one)
    if (batchNum < totalBatches - 1) {
      console.log(`⏸️  Waiting ${DELAY_MS}ms before next batch...`)
      await new Promise((resolve) => setTimeout(resolve, DELAY_MS))
    }
  }

  console.log("\n" + "=".repeat(70))
  console.log("🎉 Embedding generation complete!")
  console.log(`✓ Processed ${processedCount} chunks`)

  // Final stats
  const { count: finalMissingCount } = await supabase
    .from("godzilla_medical_dataset")
    .select("*", { count: "exact", head: true })
    .is("embedding", null)

  if (finalMissingCount === 0) {
    console.log("✓ All chunks now have embeddings!")
  } else {
    console.log(`⚠️  ${finalMissingCount} chunks still need processing`)
  }
}

// Run the script
main()
  .then(() => {
    console.log("\n✓ Script completed successfully")
    process.exit(0)
  })
  .catch((error) => {
    console.error("\n❌ Script failed:", error)
    process.exit(1)
  })
