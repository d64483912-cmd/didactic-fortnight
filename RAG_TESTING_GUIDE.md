# NelsonGPT RAG Testing Guide

## Prerequisites Checklist

Before testing the RAG pipeline, ensure the following are complete:

- [ ] **Mistral API Key Added**: Add `MISTRAL_API_KEY=your_key_here` to `.env.local`
- [ ] **Supabase Setup Complete**: Run `supabase-setup.sql` in Supabase SQL Editor
- [ ] **Embeddings Generated**: Run `npx tsx scripts/generate-embeddings.ts` to generate embeddings for all 8,800 chunks (~30 minutes)
- [ ] **Application Running**: Start the app with `npm run dev`

---

## Test Scenarios

### Test 1: Basic RAG Retrieval (Clinical Mode)

**Objective**: Verify that RAG retrieves relevant pediatric content and includes citations.

**Steps**:
1. Open NelsonGPT at `http://localhost:3000`
2. Select **"Clinical Mode"** (Mistral Small)
3. Ask: *"What is the treatment for bronchiolitis in infants?"*

**Expected Result**:
- Response includes treatment recommendations
- Citations appear as [1], [2], [3] in the text
- Medical Citations panel shows at bottom with citation numbers
- Response time < 5 seconds

**Verification**:
- Check browser console for RAG retrieval logs
- Verify no errors in terminal output
- Confirm citations match Nelson Textbook content

---

### Test 2: Complex Query (Academic Mode)

**Objective**: Test RAG with detailed academic inquiry requiring multiple sources.

**Steps**:
1. Select **"Academic Mode"** (Mistral Large)
2. Ask: *"Explain the pathophysiology and differential diagnosis of febrile seizures in children, including age-specific considerations and management protocols."*

**Expected Result**:
- Comprehensive response with pathophysiology details
- Multiple citations [1], [2], [3], [4], [5]
- References to specific chapters/pages
- Academic tone with detailed explanations

**Verification**:
- Medical Citations panel lists 3-5 citations
- Response includes terminology from Nelson Textbook
- No hallucinated information

---

### Test 3: Age-Specific Query

**Objective**: Test RAG's ability to filter by age groups.

**Steps**:
1. Ask: *"What are the developmental milestones for a 12-month-old infant?"*

**Expected Result**:
- Age-appropriate milestones listed
- Citations from Nelson Textbook developmental chapters
- Organized by domains (motor, cognitive, social, language)

**Verification**:
- Check that retrieved chunks are age-appropriate
- Verify medical citations reference pediatric development sections

---

### Test 4: Specialty-Specific Query

**Objective**: Test RAG's medical specialty filtering.

**Steps**:
1. Ask: *"What are the diagnostic criteria and treatment options for juvenile idiopathic arthritis?"*

**Expected Result**:
- Rheumatology-focused response
- Citations from rheumatology/immunology chapters
- Diagnostic criteria (ILAR classification)
- Treatment protocols

**Verification**:
- Medical specialty in retrieved chunks should be Rheumatology or Immunology
- Citations reference appropriate specialty sections

---

### Test 5: Emergency Medicine Query

**Objective**: Test quick clinical decision support.

**Steps**:
1. Select **Clinical Mode**
2. Ask: *"How do I manage a child with suspected anaphylaxis in the ER?"*

**Expected Result**:
- Immediate, actionable steps (ABC approach, epinephrine dosing)
- Quick reference format
- Key citations for emergency protocols
- Response time < 3 seconds

**Verification**:
- Clinical relevance score should be high
- Citations include emergency medicine sections

---

### Test 6: Medication Dosing Query

**Objective**: Test retrieval of specific drug information.

**Steps**:
1. Ask: *"What is the antibiotic dosing for streptococcal pharyngitis in a 5-year-old child?"*

**Expected Result**:
- Specific medication names (e.g., Amoxicillin, Penicillin V)
- Age-appropriate dosing
- Duration of treatment
- Citations from infectious disease chapters

**Verification**:
- Dosing matches standard pediatric guidelines
- Citations reference antimicrobial therapy sections

---

### Test 7: Fallback Behavior (No RAG Results)

**Objective**: Test graceful degradation when RAG doesn't find relevant chunks.

**Steps**:
1. Ask: *"What is the latest research on COVID-19 vaccines in children?"* (unlikely to be in Nelson Textbook if it's an older edition)

**Expected Result**:
- Response acknowledges limitations
- Falls back to general AI knowledge
- No forced citations
- Suggests consulting recent literature

**Verification**:
- No medical citations panel appears (or shows 0 citations)
- Response doesn't hallucinate citations
- System continues to function normally

---

### Test 8: Citation Display Verification

**Objective**: Verify the MedicalCitations UI component works correctly.

**Steps**:
1. Ask any question that generates citations
2. Look for the **"Medical References"** panel below the response
3. Click to expand it

**Expected Result**:
- Panel displays citation count correctly
- Expand animation is smooth
- Citation numbers are listed in a grid
- Descriptive text about Nelson Textbook appears
- BookOpen icon displays correctly

**Verification**:
- UI is responsive on mobile devices
- Panel collapses/expands smoothly
- Citation numbers match those in the response text

---

### Test 9: Multi-Turn Conversation

**Objective**: Test RAG context across multiple messages.

**Steps**:
1. Ask: *"What are the causes of chronic cough in children?"*
2. Follow up: *"What diagnostic tests would you recommend?"*
3. Follow up: *"How would you treat it if it's caused by asthma?"*

**Expected Result**:
- Each response retrieves relevant context
- Citations accumulate across conversation
- Context remains coherent
- Follow-up questions trigger new RAG retrievals

**Verification**:
- Check terminal logs for multiple RAG retrievals
- Each response should have relevant citations

---

### Test 10: Performance Benchmark

**Objective**: Measure RAG pipeline performance.

**Metrics to Track**:
- Query embedding generation time: < 200ms
- Vector search time: < 300ms
- Total RAG retrieval time: < 500ms
- End-to-end response time: < 5s (Academic Mode), < 3s (Clinical Mode)

**Steps**:
1. Ask 10 different medical questions
2. Record timing for each stage (check terminal logs)
3. Calculate averages

**Expected Averages**:
- Embedding: ~150ms
- Search: ~250ms
- Total RAG: ~400ms
- Full response: ~4s (Academic), ~2.5s (Clinical)

---

## Debugging & Troubleshooting

### Check Terminal Logs

Look for these log messages in the terminal:

```
✓ RAG context retrieved successfully (5 chunks)
✓ Embedding generated in 150ms
✓ Vector search completed in 250ms
⚠ RAG context retrieval failed, continuing without it
```

### Common Issues

#### Issue 1: No Citations Appearing

**Symptoms**: Responses work but no citations or Medical References panel

**Possible Causes**:
- Embeddings not generated
- Supabase function not created
- Vector search returning no results

**Solution**:
1. Check Supabase logs for errors
2. Verify `godzilla_medical_dataset` has embedding values
3. Run: `SELECT COUNT(*) FROM godzilla_medical_dataset WHERE embedding IS NOT NULL;`
4. Should return 8,800

#### Issue 2: "RAG context retrieval failed" Warning

**Symptoms**: Warning in terminal, responses work but without medical context

**Possible Causes**:
- Missing Mistral API key
- Supabase connection issue
- Function not defined

**Solution**:
1. Verify `MISTRAL_API_KEY` in `.env.local`
2. Test Supabase connection: `curl https://snomeyxocavsotozxtcx.supabase.co`
3. Check if `match_medical_documents` function exists in Supabase

#### Issue 3: Slow Response Times

**Symptoms**: Responses take > 10 seconds

**Possible Causes**:
- Missing HNSW index on embedding column
- Large result set
- Network latency

**Solution**:
1. Verify index exists: `\d godzilla_medical_dataset` in Supabase SQL Editor
2. Reduce `match_count` from 5 to 3 in `lib/rag/vector-search.ts`
3. Increase `match_threshold` from 0.7 to 0.75

#### Issue 4: Irrelevant Citations

**Symptoms**: Citations don't match the query topic

**Possible Causes**:
- Similarity threshold too low
- Query embedding not matching well
- Data quality issues

**Solution**:
1. Increase `match_threshold` to 0.75 or 0.8
2. Rephrase query to be more specific
3. Check retrieved chunk content in Supabase

---

## Manual Testing via API

You can test the RAG pipeline directly via API:

### Test Embedding Generation

```bash
curl -X POST https://api.mistral.ai/v1/embeddings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $MISTRAL_API_KEY" \
  -d '{
    "model": "mistral-embed",
    "input": ["What is the treatment for bronchiolitis?"]
  }'
```

**Expected**: Returns 1536-dimensional embedding vector

### Test Supabase Vector Search

```bash
curl -X POST https://snomeyxocavsotozxtcx.supabase.co/rest/v1/rpc/match_medical_documents \
  -H "apikey: $SUPABASE_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "query_embedding": [0.1, 0.2, ...], 
    "match_threshold": 0.7,
    "match_count": 5
  }'
```

**Expected**: Returns top 5 matching medical documents

### Test Chat API with RAG

```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [
      {"role": "user", "content": "What is bronchiolitis?"}
    ],
    "chatId": "test-chat-1",
    "userId": "test-user",
    "model": "mistral-large-latest",
    "isAuthenticated": false,
    "systemPrompt": "",
    "enableSearch": false
  }'
```

**Expected**: Streaming response with citations

---

## Success Criteria

The RAG pipeline is working correctly if:

- [x] Citations [1], [2], [3] appear in medical responses
- [x] Medical References panel displays correctly
- [x] Responses include content from Nelson Textbook
- [x] Fallback works gracefully when RAG fails
- [x] Response times are under 5 seconds
- [x] Citations are relevant to the query
- [x] No hallucinated references
- [x] Terminal shows no errors

---

## Next Steps After Testing

Once testing is complete:

1. **Document Results**: Note any issues or improvements needed
2. **Fine-Tune Parameters**: Adjust `match_threshold`, `match_count` based on results
3. **User Feedback**: Collect feedback from pediatricians using the system
4. **Performance Optimization**: If needed, optimize embedding generation or search
5. **Deploy to Production**: Follow `DEPLOYMENT_READY.md` guide

---

## Contact & Support

If you encounter issues during testing:

1. Check terminal logs for error messages
2. Review Supabase logs in dashboard
3. Verify all prerequisites are met
4. Consult `RAG_SETUP_GUIDE.md` for setup details
5. Check `RAG_INTEGRATION_COMPLETE.md` for implementation details

---

**Last Updated**: December 2024
**Version**: 1.0
**Status**: Ready for Testing (pending user setup)
