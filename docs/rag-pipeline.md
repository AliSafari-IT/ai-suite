# RAG Pipeline Documentation

## What is RAG?

Retrieval-Augmented Generation (RAG) is a technique that grounds LLM responses in specific, retrieved context rather than relying solely on the model's training data. This dramatically reduces hallucination and allows the model to answer questions about private, domain-specific content.

AI Suite implements RAG for two applications: **ai-docs** (document Q&A) and **ai-brain** (note search).

---

## Pipeline Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      INGESTION PHASE                        │
│                                                             │
│  Raw Document/Note                                          │
│       │                                                     │
│       ▼                                                     │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐  │
│  │ Text Extract  │───▶│  Chunking    │───▶│  Embedding   │  │
│  │ (PyPDF2/docx)│    │ (tiktoken)   │    │ (OpenAI)     │  │
│  └──────────────┘    └──────────────┘    └──────┬───────┘  │
│                                                  │          │
│                                           ┌──────▼───────┐  │
│                                           │  Supabase    │  │
│                                           │  pgvector    │  │
│                                           └──────────────┘  │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                      RETRIEVAL PHASE                        │
│                                                             │
│  User Query                                                 │
│       │                                                     │
│       ▼                                                     │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐  │
│  │ Query Embed  │───▶│ Vector Search│───▶│ Context      │  │
│  │ (OpenAI)     │    │ (pgvector)   │    │ Assembly     │  │
│  └──────────────┘    └──────────────┘    └──────┬───────┘  │
│                                                  │          │
│                                           ┌──────▼───────┐  │
│                                           │ LLM Generate │  │
│                                           │ (GPT-4o-mini)│  │
│                                           └──────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

---

## Ingestion Phase

### Step 1: Text Extraction

| File Type | Library     | Process                                  |
| --------- | ----------- | ---------------------------------------- |
| PDF       | PyPDF2      | Extract text from each page, concatenate |
| DOCX      | python-docx | Extract paragraphs, join with newlines   |
| TXT / MD  | Built-in    | Read as UTF-8 text                       |
| CSV       | Built-in    | Read rows, join as text                  |

### Step 2: Chunking

The chunking module (`core/chunking.py`) uses token-aware splitting:

```python
def chunk_text(text: str, chunk_size: int = 500, overlap: int = 50) -> list[str]:
    # 1. Encode text to tokens using cl100k_base (GPT-4 tokenizer)
    # 2. Slide a window of chunk_size tokens with overlap
    # 3. Decode each window back to text
    # 4. Return list of text chunks
```

**Configuration:**

| Parameter    | Default       | Description                          |
| ------------ | ------------- | ------------------------------------ |
| `chunk_size` | 500           | Maximum tokens per chunk             |
| `overlap`    | 50            | Overlap between consecutive chunks   |
| `tokenizer`  | `cl100k_base` | tiktoken encoding (GPT-4 compatible) |

**Why 500 tokens?**

- Large enough to capture complete ideas and paragraphs.
- Small enough to avoid diluting relevance in similarity search.
- Well within the embedding model's 8191-token context limit.

### Step 3: Embedding

Each chunk is embedded using OpenAI's `text-embedding-3-small`:

| Property   | Value                    |
| ---------- | ------------------------ |
| Model      | `text-embedding-3-small` |
| Dimensions | 1536                     |
| Max input  | 8191 tokens              |
| Cost       | ~$0.02 per 1M tokens     |

Batch embedding is used when processing multiple chunks:

```python
async def batch_embed(texts: list[str]) -> list[list[float]]:
    response = client.embeddings.create(
        model="text-embedding-3-small",
        input=texts
    )
    return [item.embedding for item in response.data]
```

### Step 4: Storage

Chunks and embeddings are stored in Supabase with pgvector:

```sql
INSERT INTO document_chunks (document_id, content, embedding, metadata)
VALUES ($1, $2, $3::vector, $4);
```

The `ivfflat` index accelerates similarity searches:

```sql
CREATE INDEX idx_document_chunks_embedding
ON document_chunks USING ivfflat (embedding vector_cosine_ops)
WITH (lists = 100);
```

---

## Retrieval Phase

### Step 1: Query Embedding

The user's question is embedded using the same model:

```python
query_embedding = embed_text(user_query)
```

### Step 2: Vector Similarity Search

Supabase pgvector performs cosine similarity search via an RPC function:

```sql
CREATE FUNCTION match_documents(
    query_embedding vector(1536),
    match_threshold float DEFAULT 0.7,
    match_count int DEFAULT 5
) RETURNS TABLE (id uuid, document_id uuid, content text, metadata jsonb, similarity float)
```

**Parameters:**

| Parameter         | Default | Description                     |
| ----------------- | ------- | ------------------------------- |
| `match_threshold` | 0.7     | Minimum similarity score (0--1) |
| `match_count`     | 5       | Maximum number of results       |

### Step 3: Context Assembly

Retrieved chunks are concatenated into a context block:

```python
context = "\n---\n".join([chunk.content for chunk in results])
```

### Step 4: LLM Generation

The assembled context and user query are sent to GPT-4o-mini:

```python
prompt = f"""Answer the user's question based on the following context.
If the context doesn't contain relevant information, say so.

Context:
{context}

Question: {user_query}"""
```

For ai-docs, the response is **streamed** using the Vercel AI SDK for real-time display.

---

## Similarity Metrics

| Metric            | Formula            | Used In           |
| ----------------- | ------------------ | ----------------- |
| Cosine Similarity | `1 - (a <=> b)`    | pgvector operator |
| Match Threshold   | `similarity > 0.7` | Default filter    |

### Interpreting Similarity Scores

| Score      | Interpretation                             |
| ---------- | ------------------------------------------ |
| 0.90+      | Highly relevant, near-exact semantic match |
| 0.80--0.89 | Strongly related content                   |
| 0.70--0.79 | Moderately related, threshold boundary     |
| < 0.70     | Filtered out (below threshold)             |

---

## Tuning the RAG Pipeline

| Knob                    | Effect                   | Trade-off                             |
| ----------------------- | ------------------------ | ------------------------------------- |
| Increase `chunk_size`   | More context per chunk   | Less granular retrieval               |
| Increase `overlap`      | Better boundary coverage | More chunks, higher cost              |
| Lower `match_threshold` | More results             | More noise                            |
| Increase `match_count`  | More context for LLM     | Higher token cost, potential dilution |
| Switch to `gpt-4o`      | Better reasoning         | Higher cost, slower                   |

---

## Cost Estimation

| Operation                    | Model                  | Cost           |
| ---------------------------- | ---------------------- | -------------- |
| Embed 1 document (10 chunks) | text-embedding-3-small | ~$0.0002       |
| Embed 1 query                | text-embedding-3-small | ~$0.00002      |
| Generate 1 RAG response      | GPT-4o-mini            | ~$0.002--$0.01 |
| Generate 1 insight report    | GPT-4o-mini            | ~$0.005--$0.02 |

Estimated cost for 1000 documents (avg 10 chunks each): ~$0.20 for embeddings + ~$2--$10 for queries.
