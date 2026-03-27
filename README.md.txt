📘 DocSearch AI — Grounded Documentation Q&A System (RAG)

DocSearch AI is a production-oriented Retrieval-Augmented Generation (RAG) system designed to enable hallucination-resistant question answering over unstructured documentation.

The system ingests raw content (text or URLs), transforms it into vector embeddings, retrieves semantically relevant context, and generates strictly grounded, source-cited responses using LLMs.

🚀 Live Demo

🔗 https://docsearch-ai.lovable.app

🎯 Problem Statement

Large Language Models (LLMs) are powerful but inherently non-deterministic and prone to hallucination, especially when queried on domain-specific knowledge.

This creates critical limitations:

Lack of factual grounding
Unreliable answers
No traceability
Objective

Design a system that:

Grounds responses strictly in indexed documentation
Minimizes hallucinations
Provides source-backed answers
Maintains simplicity and deployability
🏗️ System Architecture
End-to-End Flow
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
Top-K Retrieval (15)
↓
Reranking (Top 5)
↓
Context Assembly (Source-tagged)
↓
LLM (Strict Grounded Prompt)
↓
Answer + Source Attribution + Debug Info
🧠 Core Components
1. Ingestion Pipeline (ingest)
Accepts:
Raw text
External URLs
Performs:
SSRF-safe validation
Content extraction
Overlapping chunking (700 / 150)
Embedding generation
Storage in pgvector
2. Retrieval Layer (retrieve)
Generates query embeddings
Executes similarity search (match_chunks)
Retrieves Top ~15 candidates
3. Reranking Layer (within ask)
Sorts retrieved chunks by similarity
Selects Top 5 high-confidence chunks
Reduces noise before LLM
4. Generation Layer (ask)
Builds structured context
Applies strict grounding prompt
Produces:
Answer
Source references
Debug metadata
🧠 Key Design Decisions
Vector Storage: Supabase (PostgreSQL + pgvector)

Why:

SQL-native
Low operational overhead
Unified storage

Tradeoff:

Less scalable than dedicated vector DBs
Embedding Model: OpenAI text-embedding-3-small

Why:

Fast and cost-efficient
Good semantic performance

Tradeoff:

Lower accuracy vs larger models
Multi-Stage Retrieval Strategy
Stage	Purpose
Top-K Retrieval (15)	Improve recall
Reranking (Top 5)	Improve precision
LLM Context	High-quality input

Insight:
Retrieval quality depends more on chunking and threshold tuning than LLM choice.

Grounding Strategy
Strict system prompt
No external knowledge
Deterministic fallback

Impact:

Eliminates hallucinations
Ensures predictable responses
Security Model
Service role key restricted to backend
Anon key in frontend
Row-Level Security enabled
SSRF protection for URL ingestion
⚙️ Data Model
documents
id
source_name
full_text
status
chunks
id
document_id
chunk_text
embedding
source_name
🧪 Retrieval Configuration
Parameter	Value
Chunk Size	700
Overlap	150
match_threshold	0.20
match_count	15
Final context	Top 5
🐞 Debug Mode (Explainability Layer)

Each response includes:

debug: {
  retrieved_count: 15,
  used_count: 5
}

This enables:

Pipeline transparency
Retrieval diagnostics
Explainable system behavior
📊 Evaluation Results
Query	Expected Answer	Actual Answer	Correct	Notes
Auth methods	OAuth, SSO	OAuth mentioned	✅	Good retrieval
Limits	System constraints	Partial	⚠️	Missing chunk
GDP	Refusal	Refused correctly	✅	Proper grounding
🔍 Observations
Retrieval performs well for direct queries
Multi-chunk queries may lose context
Increasing retrieval improves recall but adds noise
Reranking improves final precision
System correctly refuses out-of-scope queries
📈 Evaluation Methodology

System performance was evaluated using query-level logs stored in Supabase.

Each query was analyzed across:

Retrieval effectiveness
Context relevance
Answer correctness

This enabled iterative tuning of:

chunking strategy
retrieval size
similarity threshold
⚖️ Tradeoffs
Decision	Benefit	Tradeoff
Sequential embeddings	Simplicity	Slower ingestion
No reranker model	Low complexity	Lower precision ceiling
pgvector	Cost-efficient	Limited scale
Strict prompt	No hallucination	Possible false refusal
📈 Lessons Learned
Chunking strategy critically impacts retrieval quality
Threshold tuning balances precision vs recall
Multi-stage retrieval significantly improves answers
Observability (logs + debug) is essential for evaluation
Grounding constraints improve trust but reduce flexibility
🔮 Future Improvements
Heading-aware chunking
Hybrid search (vector + keyword)
Advanced reranking (cross-encoder)
Query analytics dashboard
Multi-tenant architecture
📌 Capstone Outcome

This project demonstrates:

End-to-end RAG system design
Multi-stage retrieval optimization
Hallucination control via grounding
Secure serverless architecture
Evaluation-driven system improvement
📜 License

MIT License
