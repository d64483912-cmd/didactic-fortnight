# NelsonGPT RAG Setup Guide

This guide will help you set up the complete RAG (Retrieval-Augmented Generation) system for NelsonGPT, enabling it to retrieve and cite information from the Nelson Textbook of Pediatrics.

## 📋 Overview

Your NelsonGPT system now includes:
- ✅ **8,800 text chunks** from Nelson Textbook of Pediatrics
- ✅ **Supabase vector database** configured
- ✅ **RAG integration** in chat API
- ⏳ **Vector embeddings** need to be generated

## 🎯 What is RAG?

RAG allows NelsonGPT to:
1. **Search** through 8,800 chunks of medical text
2. **Retrieve** the most relevant information for each query
3. **Generate** responses grounded in actual textbook content
4. **Cite** specific sources with page numbers and chapters

## 🚀 Step-by-Step Setup

### Step 1: Set Up Supabase Database Schema

1. **Open your Supabase SQL Editor**:
   - Go to: https://supabase.com/dashboard/project/snomeyxocavsotozxtcx
   - Navigate to **SQL Editor**

2. **Run the setup script**:
   - Open the file `supabase-setup.sql` in this repository
   - Copy the entire contents
   - Paste into Supabase SQL Editor
   - Click **Run**

3. **Verify the setup**:
   ```sql
   -- Check if pgvector extension is enabled
   SELECT * FROM pg_extension WHERE extname = 'vector';
   
   -- Check if embedding column was added
   SELECT column_name, data_type 
   FROM information_schema.columns 
   WHERE table_name = 'godzilla_medical_dataset' 
   AND column_name = 'embedding';
   
   -- Get dataset statistics
   SELECT * FROM get_dataset_stats();
   ```

**Expected Results**:
- pgvector extension enabled ✓
- embedding column exists (type: vector) ✓
- 8,800 total chunks ✓
- 0 chunks with embeddings (we'll fix this next!)

### Step 2: Install Required Dependencies

```bash
# Install TypeScript execution tool
npm install -D tsx dotenv

# Verify installation
npx tsx --version
```

### Step 3: Ensure Environment Variables

Check your `.env.local` file has all required variables:

```env
# Required for RAG
MISTRAL_API_KEY=your_mistral_api_key_here
NEXT_PUBLIC_SUPABASE_URL=https://snomeyxocavsotozxtcx.supabase.co
SUPABASE_SERVICE_ROLE=your_service_role_key

# Already configured
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
CSRF_SECRET=your_csrf_secret
```

### Step 4: Generate Embeddings

This is the most important step! It converts your 8,800 text chunks into vector embeddings for semantic search.

```bash
# Run the embedding generation script
npx tsx scripts/generate-embeddings.ts
```

**What this does**:
- Processes chunks in batches of 10
- Generates 1536-dimensional embeddings using Mistral's embedding model
- Updates the database with embeddings
- Shows progress in real-time

**Expected output**:
```
🚀 Starting embedding generation for Nelson Textbook chunks

======================================================================
📊 Total chunks in database: 8800
⏳ Chunks needing embeddings: 8800
✓ Chunks already processed: 0

📝 Processing in batches of 10
⏱️  Delay between batches: 1000ms
======================================================================

📦 Processing batch 1...
   [1/8800] Generating embedding for chunk 12345678...
   ✓ Successfully processed chunk 12345678-...
   ...
```

**Time estimate**: 
- 8,800 chunks ÷ 10 per batch = 880 batches
- At ~2 seconds per batch = ~30 minutes total
- Cost: ~$0.10 - $0.20 (Mistral embedding pricing)

**Tips**:
- Run in a stable environment (don't close terminal)
- Can be interrupted and resumed (only processes chunks without embeddings)
- Monitor Mistral API usage dashboard

### Step 5: Verify RAG Setup

After embeddings are generated, test the system:

```bash
# Start the development server
npm run dev
```

1. **Test vector search** in Supabase SQL Editor:
   ```sql
   -- Get a sample embedding
   SELECT embedding FROM godzilla_medical_dataset 
   WHERE embedding IS NOT NULL 
   LIMIT 1;
   
   -- Test similarity search
   SELECT * FROM match_medical_documents(
     (SELECT embedding FROM godzilla_medical_dataset LIMIT 1),
     0.7,
     5
   );
   ```

2. **Test in NelsonGPT UI**:
   - Open http://localhost:3000
   - Ask: "What is the treatment for bronchiolitis in infants?"
   - Look for citation numbers [1], [2], etc. in the response
   - Verify sources are cited from Nelson Textbook

### Step 6: Monitor and Optimize

**Check statistics**:
```sql
SELECT * FROM get_dataset_stats();
```

Expected output:
```json
{
  "total_chunks": 8800,
  "total_tokens": 2640000,
  "avg_tokens_per_chunk": 300,
  "specialties": 25,
  "books": 1,
  "chapters": 150,
  "chunks_with_embeddings": 8800
}
```

**Test search quality**:
```sql
-- Test specific medical query
SELECT 
  book_title,
  chapter_title,
  page_number,
  medical_specialty,
  similarity
FROM match_medical_documents(
  (SELECT embedding FROM godzilla_medical_dataset 
   WHERE text ILIKE '%bronchiolitis%' LIMIT 1),
  0.7,
  10
)
ORDER BY similarity DESC;
```

## 🎨 How RAG Works in NelsonGPT

### Flow Diagram

```
User Query
    ↓
Generate Embedding (Mistral)
    ↓
Vector Similarity Search (Supabase)
    ↓
Retrieve Top 5 Chunks
    ↓
Add to System Prompt
    ↓
Generate Response (Mistral AI)
    ↓
Return with Citations
```

### Example

**User asks**: "What is the appropriate antibiotic for otitis media in a 3-year-old?"

**RAG retrieves**:
1. Chunk about otitis media treatment guidelines
2. Chunk about antibiotic dosing for children
3. Chunk about age-specific considerations
4. Chunk about treatment duration
5. Chunk about follow-up care

**AI generates response**:
"For acute otitis media in a 3-year-old, the first-line treatment is amoxicillin at 80-90 mg/kg/day divided twice daily [1]. For penicillin-allergic patients, azithromycin can be used [2]..."

**Citations shown**:
- [1] Nelson Textbook of Pediatrics - Otitis Media (Infectious Diseases)
- [2] Nelson Textbook of Pediatrics - Antimicrobial Therapy (page 1234)

## 🔧 Configuration Options

### Adjust Search Parameters

Edit `lib/rag/vector-search.ts`:

```typescript
// Change number of retrieved chunks
const { context, citations } = await getMedicalContext(
  userMessage.content,
  10 // Change from 5 to 10 for more context
)

// Adjust similarity threshold
export async function searchMedicalDocuments(
  query: string,
  options: SearchOptions = {}
) {
  const {
    matchThreshold = 0.6, // Lower = more results (less strict)
    matchCount = 10,      // More chunks
    // ...
  } = options
}
```

### Filter by Specialty or Age Group

```typescript
const documents = await searchMedicalDocuments(query, {
  matchCount: 5,
  matchThreshold: 0.7,
  filterSpecialty: "Cardiology", // Only cardiology content
  filterAgeGroup: "infant",       // Only infant-related content
})
```

## 📊 Performance Tips

### 1. Optimize Batch Size
```typescript
// In scripts/generate-embeddings.ts
const BATCH_SIZE = 20 // Increase for faster processing
const DELAY_MS = 500  // Reduce if no rate limit issues
```

### 2. Index Optimization
```sql
-- Already created, but you can rebuild if needed
REINDEX INDEX godzilla_medical_embedding_idx;
```

### 3. Query Optimization
```sql
-- Analyze query performance
EXPLAIN ANALYZE
SELECT * FROM match_medical_documents(
  query_embedding,
  0.7,
  5
);
```

## 🐛 Troubleshooting

### Issue: Embeddings not generating

**Symptoms**: Script fails or shows errors

**Solutions**:
```bash
# 1. Check Mistral API key
curl https://api.mistral.ai/v1/models \
  -H "Authorization: Bearer $MISTRAL_API_KEY"

# 2. Check Supabase connection
# In Supabase SQL Editor:
SELECT COUNT(*) FROM godzilla_medical_dataset;

# 3. Check for API rate limits
# Wait a few minutes and retry
# Increase DELAY_MS in the script
```

### Issue: No citations in responses

**Symptoms**: AI responds but doesn't show [1], [2] citations

**Solutions**:
1. **Check embeddings exist**:
   ```sql
   SELECT COUNT(*) FROM godzilla_medical_dataset 
   WHERE embedding IS NOT NULL;
   ```

2. **Check search function works**:
   ```sql
   SELECT * FROM match_medical_documents(
     (SELECT embedding FROM godzilla_medical_dataset LIMIT 1),
     0.7, 5
   );
   ```

3. **Lower similarity threshold** in `lib/rag/vector-search.ts`:
   ```typescript
   matchThreshold = 0.5 // Was 0.7
   ```

### Issue: Slow search performance

**Solutions**:
```sql
-- 1. Check index exists
SELECT indexname, indexdef 
FROM pg_indexes 
WHERE tablename = 'godzilla_medical_dataset';

-- 2. Analyze table
ANALYZE godzilla_medical_dataset;

-- 3. Vacuum table
VACUUM ANALYZE godzilla_medical_dataset;
```

## 🎯 Testing Queries

Try these queries to test RAG functionality:

### Clinical Mode Queries:
```
- "What is the antibiotic dosing for acute otitis media in a 3-year-old?"
- "How do I manage febrile seizures in the ER?"
- "What's the appropriate fluid resuscitation for a dehydrated infant?"
```

### Academic Mode Queries:
```
- "Explain the pathophysiology of bronchiolitis in infants"
- "What are the developmental milestones for a 12-month-old?"
- "Describe the differential diagnosis for fever and petechial rash"
```

## 📈 Success Metrics

Your RAG system is working well if:
- ✅ Search returns results in <500ms
- ✅ Citations appear in most responses
- ✅ Cited content is relevant to the query
- ✅ Similarity scores are >0.7 for top results
- ✅ AI explicitly references retrieved information

## 🚀 Next Steps

Once RAG is working:

1. **Fine-tune retrieval**:
   - Adjust chunk sizes if needed
   - Experiment with different embedding models
   - Add metadata filters

2. **Improve citations**:
   - Display citation panel in UI
   - Add "View Source" links
   - Show confidence scores

3. **Monitor usage**:
   - Track which specialties are queried most
   - Identify gaps in coverage
   - Add more medical literature

4. **Scale up**:
   - Add more medical textbooks
   - Include clinical guidelines
   - Integrate drug databases

## 📚 Additional Resources

- **Mistral Embeddings**: https://docs.mistral.ai/capabilities/embeddings/
- **Supabase pgvector**: https://supabase.com/docs/guides/ai/vector-columns
- **RAG Best Practices**: https://www.pinecone.io/learn/retrieval-augmented-generation/

---

**Need help?** Check the troubleshooting section or review the logs for specific error messages.

🩺 **NelsonGPT with RAG - Evidence-based pediatric care powered by AI!**
