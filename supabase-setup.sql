-- ============================================================
-- NelsonGPT RAG Setup for Supabase
-- This script sets up vector search capabilities for the 
-- Nelson Textbook of Pediatrics knowledge base
-- ============================================================

-- Step 1: Enable pgvector extension for vector similarity search
-- Run this in your Supabase SQL Editor
CREATE EXTENSION IF NOT EXISTS vector;

-- Step 2: Add embedding column to your existing table
-- This will store vector embeddings for semantic search
ALTER TABLE public.godzilla_medical_dataset 
ADD COLUMN IF NOT EXISTS embedding vector(1536);

-- Step 3: Create an index for faster vector similarity searches
-- This uses HNSW (Hierarchical Navigable Small World) algorithm
CREATE INDEX IF NOT EXISTS godzilla_medical_embedding_idx 
ON public.godzilla_medical_dataset 
USING hnsw (embedding vector_cosine_ops);

-- Step 4: Create a function to search similar medical content
-- This function will be called from the NelsonGPT application
CREATE OR REPLACE FUNCTION match_medical_documents(
  query_embedding vector(1536),
  match_threshold float DEFAULT 0.7,
  match_count int DEFAULT 5,
  filter_specialty text DEFAULT NULL,
  filter_age_group text DEFAULT NULL
)
RETURNS TABLE (
  id uuid,
  text text,
  source_dataset text,
  medical_specialty text,
  keywords text,
  book_title text,
  chapter_title text,
  page_number integer,
  age_groups text,
  clinical_relevance_score double precision,
  similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    gmd.id,
    gmd.text,
    gmd.source_dataset,
    gmd.medical_specialty,
    gmd.keywords,
    gmd.book_title,
    gmd.chapter_title,
    gmd.page_number,
    gmd.age_groups,
    gmd.clinical_relevance_score,
    1 - (gmd.embedding <=> query_embedding) as similarity
  FROM public.godzilla_medical_dataset gmd
  WHERE 
    gmd.embedding IS NOT NULL
    AND (filter_specialty IS NULL OR gmd.medical_specialty = filter_specialty)
    AND (filter_age_group IS NULL OR gmd.age_groups ILIKE '%' || filter_age_group || '%')
    AND 1 - (gmd.embedding <=> query_embedding) > match_threshold
  ORDER BY gmd.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;

-- Step 5: Create a function to get context for AI with metadata
CREATE OR REPLACE FUNCTION get_medical_context(
  query_embedding vector(1536),
  max_chunks int DEFAULT 5
)
RETURNS json
LANGUAGE plpgsql
AS $$
DECLARE
  result json;
BEGIN
  SELECT json_agg(
    json_build_object(
      'text', text,
      'source', book_title || ' - ' || COALESCE(chapter_title, 'Chapter ' || page_number),
      'specialty', medical_specialty,
      'keywords', keywords,
      'page', page_number,
      'age_group', age_groups,
      'similarity', similarity
    )
  )
  INTO result
  FROM (
    SELECT * FROM match_medical_documents(
      query_embedding,
      0.7,
      max_chunks
    )
  ) AS matches;
  
  RETURN COALESCE(result, '[]'::json);
END;
$$;

-- Step 6: Create helper function for keyword search (fallback)
CREATE OR REPLACE FUNCTION search_medical_by_keywords(
  search_keywords text,
  match_count int DEFAULT 5
)
RETURNS TABLE (
  id uuid,
  text text,
  source_dataset text,
  medical_specialty text,
  keywords text,
  book_title text,
  chapter_title text,
  page_number integer
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    gmd.id,
    gmd.text,
    gmd.source_dataset,
    gmd.medical_specialty,
    gmd.keywords,
    gmd.book_title,
    gmd.chapter_title,
    gmd.page_number
  FROM public.godzilla_medical_dataset gmd
  WHERE 
    gmd.text ILIKE '%' || search_keywords || '%'
    OR gmd.keywords ILIKE '%' || search_keywords || '%'
    OR gmd.chapter_title ILIKE '%' || search_keywords || '%'
  ORDER BY gmd.clinical_relevance_score DESC NULLS LAST
  LIMIT match_count;
END;
$$;

-- Step 7: Grant necessary permissions
-- Allow authenticated users to search the medical dataset
GRANT SELECT ON public.godzilla_medical_dataset TO authenticated;
GRANT SELECT ON public.godzilla_medical_dataset TO anon;

-- Allow execution of search functions
GRANT EXECUTE ON FUNCTION match_medical_documents TO authenticated;
GRANT EXECUTE ON FUNCTION match_medical_documents TO anon;
GRANT EXECUTE ON FUNCTION get_medical_context TO authenticated;
GRANT EXECUTE ON FUNCTION get_medical_context TO anon;
GRANT EXECUTE ON FUNCTION search_medical_by_keywords TO authenticated;
GRANT EXECUTE ON FUNCTION search_medical_by_keywords TO anon;

-- Step 8: Create a view for easy access to medical content
CREATE OR REPLACE VIEW medical_content_summary AS
SELECT 
  source_dataset,
  medical_specialty,
  COUNT(*) as chunk_count,
  AVG(chunk_token_count) as avg_tokens,
  COUNT(DISTINCT book_title) as unique_books,
  COUNT(DISTINCT chapter_title) as unique_chapters
FROM public.godzilla_medical_dataset
GROUP BY source_dataset, medical_specialty;

-- Step 9: Create sample statistics function
CREATE OR REPLACE FUNCTION get_dataset_stats()
RETURNS json
LANGUAGE plpgsql
AS $$
DECLARE
  result json;
BEGIN
  SELECT json_build_object(
    'total_chunks', COUNT(*),
    'total_tokens', SUM(chunk_token_count),
    'avg_tokens_per_chunk', AVG(chunk_token_count),
    'specialties', COUNT(DISTINCT medical_specialty),
    'books', COUNT(DISTINCT book_title),
    'chapters', COUNT(DISTINCT chapter_title),
    'chunks_with_embeddings', COUNT(*) FILTER (WHERE embedding IS NOT NULL)
  )
  INTO result
  FROM public.godzilla_medical_dataset;
  
  RETURN result;
END;
$$;

-- ============================================================
-- IMPORTANT NEXT STEPS:
-- ============================================================
-- 1. Generate embeddings for your 8,800 chunks
--    You'll need to use OpenAI's embedding API or Mistral's embedding
--    to create vector embeddings for each text chunk
--
-- 2. Update the embeddings in the database:
--    UPDATE godzilla_medical_dataset 
--    SET embedding = your_generated_embedding 
--    WHERE id = chunk_id;
--
-- 3. Test the search function:
--    SELECT * FROM match_medical_documents(
--      (SELECT embedding FROM godzilla_medical_dataset LIMIT 1),
--      0.7,
--      5
--    );
-- ============================================================

-- Verification queries
SELECT 'Setup complete! Run these queries to verify:' as status;
SELECT 'Total chunks:', COUNT(*) FROM public.godzilla_medical_dataset;
SELECT 'Chunks with embeddings:', COUNT(*) FROM public.godzilla_medical_dataset WHERE embedding IS NOT NULL;
SELECT * FROM get_dataset_stats();
