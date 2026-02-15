# 📘 README.md

```markdown
# DocSearch AI — Retrieval-Augmented Documentation Assistant

DocSearch AI is a production-ready Retrieval-Augmented Generation (RAG) system built using Supabase (PostgreSQL + pgvector) and OpenAI.

It allows users to ingest documentation (Paste or URL), index it into a vector database, and ask natural language questions grounded strictly in the indexed content.

---

## 🚀 Live Demo

🔗 https://docsearch-ai.lovable.app

---

## 🎯 Problem Statement

LLMs are powerful, but they hallucinate when answering domain-specific questions without grounded context.

DocSearch AI solves this by:

- Converting documentation into embeddings
- Storing them in pgvector
- Performing semantic retrieval
- Generating answers strictly from retrieved context

---

## 🏗️ Architecture Overview

User  
↓  
Lovable Frontend  
↓  
Supabase Edge Function (`ask`)  
↓  
OpenAI Embedding API  
↓  
pgvector Similarity Search (`match_chunks`)  
↓  
Context Assembly  
↓  
GPT (Grounded Prompt)  
↓  
Answer + Source Citation  

---

## 🧠 Core Features

### ✅ Multi-Source Ingestion
- Paste text
- URL ingestion (HTML cleaned and processed)

### ✅ Proper Chunking Strategy
- 700 character chunks
- 150 character overlap
- Multi-vector storage per document

### ✅ Vector Search (pgvector)
- Similarity threshold tuning
- Configurable match count
- Top-K retrieval

### ✅ Grounded LLM Responses
- Strict system prompt
- Extracts from bullet lists
- Refuses out-of-scope questions
- Cites sources

### ✅ Document Lifecycle Management
- Indexed sources table
- Delete document
- Automatic vector cleanup

---

## 🛠️ Tech Stack

- Supabase Edge Functions
- PostgreSQL
- pgvector extension
- OpenAI Embeddings (`text-embedding-3-small`)
- GPT (`gpt-4o-mini`)
- Lovable frontend

---

## 🔐 Security Model

- Service Role Key used only in Edge Functions
- Anon Key used in frontend
- Row Level Security configured for read access
- No API keys exposed in client code

---

## 📊 Retrieval Configuration

| Parameter | Value |
|-----------|--------|
| Chunk Size | 700 chars |
| Overlap | 150 chars |
| match_threshold | 0.35 |
| match_count | 8 |
| Temperature | 0.2 |

These values were tuned to balance precision and recall.

---

## 🧪 Example Queries

**In-Scope**
- What are the simulation limits?
- What authentication methods are supported?
- What compliance certifications exist?

**Out-of-Scope**
- What is the GDP of India?

System correctly refuses out-of-scope queries.

---

## 📂 Project Structure

```

supabase/
functions/
ingest/
retrieve/
ask/
delete-document/

```

---

## ⚙️ Setup Instructions

1. Create a Supabase project
2. Enable pgvector extension
3. Create `documents` and `chunks` tables
4. Create `match_chunks` RPC function
5. Add environment variables:
   - SUPABASE_URL
   - SUPABASE_SERVICE_ROLE_KEY
   - OPENAI_API_KEY
6. Deploy edge functions:
```

supabase functions deploy ingest
supabase functions deploy retrieve
supabase functions deploy ask
supabase functions deploy delete-document

```

---

## 📈 Lessons Learned

- Chunking strategy significantly impacts retrieval quality
- Threshold tuning affects recall vs precision tradeoff
- Prompt strictness can cause false refusals
- RLS behavior differs between anon and service role keys
- CORS handling is essential for Edge Functions

---

## 🔮 Future Improvements

- Heading-aware chunking
- Query logging and analytics
- Reranking layer
- Multi-user authentication
- Improved HTML content extraction

---

## 📌 Author

Built as an AI engineering capstone project demonstrating full-stack RAG system implementation.

---

## 📜 License

MIT License
