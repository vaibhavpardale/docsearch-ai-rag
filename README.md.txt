
# 📘 DocSearch AI — Grounded Documentation Q&A System (RAG)

DocSearch AI is a **production-oriented Retrieval-Augmented Generation (RAG) system** designed to enable **hallucination-resistant question answering over unstructured documentation**.

The system ingests raw content (text or URLs), transforms it into vector embeddings, and retrieves semantically relevant context to generate **strictly grounded, source-cited responses** using LLMs.

---

# 🚀 Live Demo

🔗 [https://docsearch-ai.lovable.app](https://docsearch-ai.lovable.app)

---

# 🎯 Problem Statement

Large Language Models (LLMs) are powerful but inherently **non-deterministic and prone to hallucination**, especially when queried on domain-specific or proprietary knowledge.

This creates a critical limitation for real-world applications:

* Lack of factual grounding
* Unreliable responses
* No traceability to source data

### Objective

Design a system that:

* Grounds responses strictly in provided documentation
* Minimizes hallucinations
* Provides traceable, source-backed answers
* Maintains simplicity and deployability

---

# 🏗️ System Architecture

## End-to-End Flow

```text
User Query
↓
Frontend (Lovable)
↓
Supabase Edge Function (ask)
↓
Query Embedding (OpenAI)
↓
Vector Similarity Search (pgvector RPC)
↓
Top-K Context Retrieval
↓
Context Assembly (Source-tagged)
↓
LLM (Strict Grounded Prompt)
↓
Answer + Source Attribution
```

---

## Core Components

### 1. Ingestion Pipeline (`ingest`)

* Accepts:

  * Raw text input
  * External URLs (HTML)
* Performs:

  * SSRF-safe URL validation
  * Content extraction
  * Chunking
  * Embedding generation
  * Storage in vector-enabled database

---

### 2. Retrieval Layer (`retrieve`)

* Generates query embeddings
* Executes similarity search via `match_chunks` RPC
* Applies:

  * Threshold filtering
  * Top-K selection

---

### 3. Generation Layer (`ask`)

* Assembles retrieved chunks into structured context
* Enforces strict prompt constraints:

  * No external knowledge usage
  * Deterministic fallback for missing information
* Produces:

  * Answer
  * Deduplicated source references

---

# 🧠 Key Design Decisions

## 1. Vector Storage: **Supabase (PostgreSQL + pgvector)**

**Rationale:**

* SQL-native querying and joins
* Lower operational overhead vs managed vector DBs
* Unified storage (documents + embeddings)

**Tradeoff:**

* Limited scalability vs specialized vector databases (e.g., Pinecone)

---

## 2. Embedding Model: **OpenAI `text-embedding-3-small`**

**Rationale:**

* Cost-efficient and low-latency
* Sufficient semantic performance for documentation search

**Tradeoff:**

* Lower representational power vs larger embedding models

---

## 3. Retrieval Configuration

| Parameter       | Value          | Purpose                         |
| --------------- | -------------- | ------------------------------- |
| Chunk Size      | ~800 chars     | Balance context vs granularity  |
| Overlap         | None (initial) | Simplicity-first implementation |
| match_threshold | 0.20           | Precision control               |
| match_count     | 6–8            | Recall control                  |

**Insight:**
Retrieval quality is highly sensitive to:

* Chunking strategy
* Threshold tuning
  …often more than LLM model choice in grounded systems.

---

## 4. Grounded Generation Strategy

* Strict system prompt:

  * “Answer ONLY using provided context”
* Deterministic fallback:

  * “I cannot find this information…”

**Impact:**

* Eliminates hallucinations
* Ensures predictable system behavior
* Improves trustworthiness for enterprise use cases

---

## 5. Security Model

* Service role key restricted to backend (Edge Functions)
* Anon key used in frontend
* Row-Level Security (RLS) enforced
* SSRF protection for URL ingestion

---

# ⚙️ Data Model

## Tables

### `documents`

* `id`
* `source_name`
* `full_text`
* `status`

### `chunks`

* `id`
* `document_id`
* `chunk_text`
* `embedding` (pgvector)
* `source_name`

---

## Retrieval Function

### `match_chunks` (PostgreSQL RPC)

* Input:

  * Query embedding
  * Threshold
  * Match count
* Output:

  * Top-K semantically similar chunks

---

# 🧪 System Evaluation (Qualitative)

## Retrieval Behavior

| Scenario             | Outcome           |
| -------------------- | ----------------- |
| Well-defined queries | High accuracy     |
| Sparse documentation | Partial retrieval |
| Ambiguous queries    | Mixed relevance   |
| Out-of-scope queries | Correct refusal   |

---

## Failure Modes

### 1. Boundary Loss

* Caused by lack of chunk overlap
* Leads to incomplete answers

### 2. Threshold Sensitivity

* High threshold → misses relevant chunks
* Low threshold → introduces noise

### 3. Context Fragmentation

* Independent chunks may lack full semantic continuity

---

# 📊 Example Queries

### In-Scope

* What authentication methods are supported?
* What are the system limitations?
* What compliance certifications exist?

### Out-of-Scope

* What is the GDP of India?

**System Behavior:**
Correctly refuses unsupported queries with deterministic fallback.

---

# ⚖️ Tradeoffs & Design Choices

| Decision             | Benefit            | Tradeoff               |
| -------------------- | ------------------ | ---------------------- |
| Sequential embedding | Simplicity         | Slower ingestion       |
| No reranking         | Lower complexity   | Reduced precision      |
| No hybrid search     | Clean architecture | Misses keyword matches |
| No chunk overlap     | Simpler logic      | Boundary loss          |

---

# 📈 Lessons Learned

* Retrieval quality depends heavily on chunking strategy
* Threshold tuning directly impacts precision-recall balance
* Strict prompts reduce hallucinations but can increase false refusals
* Backend-controlled orchestration improves system reliability
* Security considerations (SSRF, key isolation) are critical even in prototypes

---

# 🔮 Future Improvements

* Overlapping / heading-aware chunking
* Reranking layer (cross-encoder)
* Hybrid search (vector + keyword)
* Query logging and analytics
* Multi-tenant architecture

---

# 📌 Capstone Outcome

This project demonstrates:

* End-to-end RAG system design and implementation
* Retrieval optimization via parameter tuning
* Controlled hallucination through prompt constraints
* Secure, serverless backend architecture
* Practical tradeoff management in AI system design

---

# 📜 License

MIT License
