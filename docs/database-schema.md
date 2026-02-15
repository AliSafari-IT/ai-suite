# Database Schema Documentation

## Overview

AI Suite uses Supabase PostgreSQL with the pgvector extension for vector similarity search. The schema supports three applications with a shared audit log and Row Level Security (RLS) on all tables.

---

## Entity Relationship Diagram

```mermaid
erDiagram
    auth_users ||--o{ documents : "owns"
    auth_users ||--o{ notes : "owns"
    auth_users ||--o{ landing_pages : "owns"
    auth_users ||--o{ audit_logs : "generates"
    documents ||--o{ document_chunks : "contains"
    notes ||--o{ note_chunks : "contains"

    auth_users {
        uuid id PK
        text email
        timestamptz created_at
    }

    documents {
        uuid id PK
        text title
        text content
        text file_type
        uuid user_id FK
        timestamptz created_at
        timestamptz updated_at
    }

    document_chunks {
        uuid id PK
        uuid document_id FK
        text content
        vector_1536 embedding
        jsonb metadata
        timestamptz created_at
    }

    notes {
        uuid id PK
        text title
        text content
        text summary
        text_array tags
        uuid user_id FK
        timestamptz created_at
        timestamptz updated_at
    }

    note_chunks {
        uuid id PK
        uuid note_id FK
        text content
        vector_1536 embedding
        jsonb metadata
        timestamptz created_at
    }

    landing_pages {
        uuid id PK
        text business_idea
        text hero_title
        text hero_subtitle
        jsonb features
        jsonb pricing
        text_array color_palette
        text seo_title
        text seo_description
        text html_content
        uuid user_id FK
        timestamptz created_at
    }

    audit_logs {
        uuid id PK
        text action
        uuid user_id FK
        text resource_type
        text resource_id
        jsonb metadata
        timestamptz created_at
    }
```

---

## Tables

### documents

Stores uploaded document metadata and extracted text. Used by ai-docs.

| Column       | Type        | Constraints                     | Description                              |
| ------------ | ----------- | ------------------------------- | ---------------------------------------- |
| `id`         | uuid        | PK, default `gen_random_uuid()` | Unique identifier                        |
| `title`      | text        | NOT NULL                        | Document filename or custom title        |
| `content`    | text        | --                              | Full extracted text content              |
| `file_type`  | text        | --                              | File extension (pdf, docx, txt, md, csv) |
| `user_id`    | uuid        | FK -> auth.users, CASCADE       | Owner                                    |
| `created_at` | timestamptz | default `now()`                 | Upload timestamp                         |
| `updated_at` | timestamptz | default `now()`                 | Last modification                        |

### document_chunks

Stores chunked text with vector embeddings for similarity search.

| Column        | Type         | Constraints              | Description                           |
| ------------- | ------------ | ------------------------ | ------------------------------------- |
| `id`          | uuid         | PK                       | Unique identifier                     |
| `document_id` | uuid         | FK -> documents, CASCADE | Parent document                       |
| `content`     | text         | NOT NULL                 | Chunk text content                    |
| `embedding`   | vector(1536) | --                       | OpenAI embedding vector               |
| `metadata`    | jsonb        | default `{}`             | Chunk metadata (position, page, etc.) |
| `created_at`  | timestamptz  | default `now()`          | Creation timestamp                    |

### notes

Stores user notes with AI-generated summaries and tags. Used by ai-brain.

| Column       | Type        | Constraints               | Description                     |
| ------------ | ----------- | ------------------------- | ------------------------------- |
| `id`         | uuid        | PK                        | Unique identifier               |
| `title`      | text        | NOT NULL                  | Note title                      |
| `content`    | text        | NOT NULL                  | Full markdown content           |
| `summary`    | text        | --                        | AI-generated summary            |
| `tags`       | text[]      | default `{}`              | AI-generated tags (GIN indexed) |
| `user_id`    | uuid        | FK -> auth.users, CASCADE | Owner                           |
| `created_at` | timestamptz | default `now()`           | Creation timestamp              |
| `updated_at` | timestamptz | default `now()`           | Last modification               |

### note_chunks

Same structure as document_chunks but linked to notes.

### landing_pages

Stores AI-generated landing page data. Used by ai-landing.

| Column            | Type        | Constraints               | Description                     |
| ----------------- | ----------- | ------------------------- | ------------------------------- |
| `id`              | uuid        | PK                        | Unique identifier               |
| `business_idea`   | text        | NOT NULL                  | Original user input             |
| `hero_title`      | text        | --                        | Generated hero headline         |
| `hero_subtitle`   | text        | --                        | Generated hero subtitle         |
| `features`        | jsonb       | default `[]`              | Array of feature objects        |
| `pricing`         | jsonb       | default `[]`              | Array of pricing tier objects   |
| `color_palette`   | text[]      | default `{}`              | 5 hex color strings             |
| `seo_title`       | text        | --                        | SEO meta title                  |
| `seo_description` | text        | --                        | SEO meta description            |
| `html_content`    | text        | --                        | Full JSON blob for re-rendering |
| `user_id`         | uuid        | FK -> auth.users, CASCADE | Owner                           |
| `created_at`      | timestamptz | default `now()`           | Creation timestamp              |

### audit_logs

Records sensitive operations for security and compliance.

| Column          | Type        | Constraints                | Description                           |
| --------------- | ----------- | -------------------------- | ------------------------------------- |
| `id`            | uuid        | PK                         | Unique identifier                     |
| `action`        | text        | NOT NULL                   | Action name (e.g., `document.delete`) |
| `user_id`       | uuid        | FK -> auth.users, SET NULL | Actor                                 |
| `resource_type` | text        | NOT NULL                   | Resource type (e.g., `document`)      |
| `resource_id`   | text        | --                         | Resource identifier                   |
| `metadata`      | jsonb       | default `{}`               | Additional context                    |
| `created_at`    | timestamptz | default `now()`            | Timestamp                             |

---

## Row Level Security (RLS)

All tables have RLS enabled. Policies enforce that:

1. **Users** can only read, create, update, and delete their own resources.
2. **Service role** has full access (for server-side operations).
3. **Chunk tables** inherit access from their parent table via subquery.

### Policy Pattern

```sql
-- Direct ownership
CREATE POLICY "Users can view own documents"
  ON documents FOR SELECT
  USING (auth.uid() = user_id);

-- Inherited ownership (chunks)
CREATE POLICY "Users can view own document chunks"
  ON document_chunks FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM documents
      WHERE documents.id = document_chunks.document_id
      AND documents.user_id = auth.uid()
    )
  );

-- Service role bypass
CREATE POLICY "Service role full access to documents"
  ON documents FOR ALL
  USING (auth.role() = 'service_role');
```

---

## Vector Search Functions

### match_documents

```sql
match_documents(
  query_embedding vector(1536),
  match_threshold float DEFAULT 0.7,
  match_count int DEFAULT 5
) RETURNS TABLE (id, document_id, content, metadata, similarity)
```

### match_notes

```sql
match_notes(
  query_embedding vector(1536),
  match_threshold float DEFAULT 0.7,
  match_count int DEFAULT 5
) RETURNS TABLE (id, note_id, content, metadata, similarity)
```

---

## Indexes

| Index                           | Table           | Type             | Purpose                       |
| ------------------------------- | --------------- | ---------------- | ----------------------------- |
| `idx_document_chunks_embedding` | document_chunks | ivfflat (cosine) | Vector similarity search      |
| `idx_note_chunks_embedding`     | note_chunks     | ivfflat (cosine) | Vector similarity search      |
| `idx_documents_user`            | documents       | btree            | User-scoped queries           |
| `idx_notes_user`                | notes           | btree            | User-scoped queries           |
| `idx_landing_pages_user`        | landing_pages   | btree            | User-scoped queries           |
| `idx_audit_logs_user`           | audit_logs      | btree            | User-scoped audit queries     |
| `idx_audit_logs_resource`       | audit_logs      | btree            | Resource-based lookups        |
| `idx_notes_tags`                | notes           | GIN              | Tag array containment queries |

---

## Migration Strategy

The schema is defined in `supabase-schema.sql` at the project root. To apply:

1. Open the Supabase SQL Editor.
2. Paste the full SQL script.
3. Execute.

For incremental changes, create numbered migration files in a `supabase/migrations/` directory and use the Supabase CLI.
