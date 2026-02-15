-- Enable the pgvector extension
create extension if not exists vector;

-- ============================================
-- TABLES
-- ============================================

-- Documents table (ai-docs)
create table if not exists documents (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  content text,
  file_type text,
  user_id uuid references auth.users(id) on delete cascade,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Document chunks with embeddings (ai-docs)
create table if not exists document_chunks (
  id uuid default gen_random_uuid() primary key,
  document_id uuid references documents(id) on delete cascade,
  content text not null,
  embedding vector(1536),
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

-- Notes table (ai-brain)
create table if not exists notes (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  content text not null,
  summary text,
  tags text[] default '{}',
  user_id uuid references auth.users(id) on delete cascade,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Note chunks with embeddings (ai-brain)
create table if not exists note_chunks (
  id uuid default gen_random_uuid() primary key,
  note_id uuid references notes(id) on delete cascade,
  content text not null,
  embedding vector(1536),
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

-- Landing pages (ai-landing)
create table if not exists landing_pages (
  id uuid default gen_random_uuid() primary key,
  business_idea text not null,
  hero_title text,
  hero_subtitle text,
  features jsonb default '[]'::jsonb,
  pricing jsonb default '[]'::jsonb,
  color_palette text[] default '{}',
  seo_title text,
  seo_description text,
  html_content text,
  user_id uuid references auth.users(id) on delete cascade,
  created_at timestamptz default now()
);

-- Audit logs (shared)
create table if not exists audit_logs (
  id uuid default gen_random_uuid() primary key,
  action text not null,
  user_id uuid references auth.users(id) on delete set null,
  resource_type text not null,
  resource_id text,
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

-- ============================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================

-- Enable RLS on all tables
alter table documents enable row level security;
alter table document_chunks enable row level security;
alter table notes enable row level security;
alter table note_chunks enable row level security;
alter table landing_pages enable row level security;
alter table audit_logs enable row level security;

-- Documents: Users can only access their own documents
create policy "Users can view own documents"
  on documents for select
  using (auth.uid() = user_id);

create policy "Users can insert own documents"
  on documents for insert
  with check (auth.uid() = user_id);

create policy "Users can update own documents"
  on documents for update
  using (auth.uid() = user_id);

create policy "Users can delete own documents"
  on documents for delete
  using (auth.uid() = user_id);

-- Document chunks: Access via parent document ownership
create policy "Users can view own document chunks"
  on document_chunks for select
  using (
    exists (
      select 1 from documents
      where documents.id = document_chunks.document_id
      and documents.user_id = auth.uid()
    )
  );

create policy "Users can insert own document chunks"
  on document_chunks for insert
  with check (
    exists (
      select 1 from documents
      where documents.id = document_chunks.document_id
      and documents.user_id = auth.uid()
    )
  );

create policy "Users can delete own document chunks"
  on document_chunks for delete
  using (
    exists (
      select 1 from documents
      where documents.id = document_chunks.document_id
      and documents.user_id = auth.uid()
    )
  );

-- Notes: Users can only access their own notes
create policy "Users can view own notes"
  on notes for select
  using (auth.uid() = user_id);

create policy "Users can insert own notes"
  on notes for insert
  with check (auth.uid() = user_id);

create policy "Users can update own notes"
  on notes for update
  using (auth.uid() = user_id);

create policy "Users can delete own notes"
  on notes for delete
  using (auth.uid() = user_id);

-- Note chunks: Access via parent note ownership
create policy "Users can view own note chunks"
  on note_chunks for select
  using (
    exists (
      select 1 from notes
      where notes.id = note_chunks.note_id
      and notes.user_id = auth.uid()
    )
  );

create policy "Users can insert own note chunks"
  on note_chunks for insert
  with check (
    exists (
      select 1 from notes
      where notes.id = note_chunks.note_id
      and notes.user_id = auth.uid()
    )
  );

create policy "Users can delete own note chunks"
  on note_chunks for delete
  using (
    exists (
      select 1 from notes
      where notes.id = note_chunks.note_id
      and notes.user_id = auth.uid()
    )
  );

-- Landing pages: Users can only access their own pages
create policy "Users can view own landing pages"
  on landing_pages for select
  using (auth.uid() = user_id);

create policy "Users can insert own landing pages"
  on landing_pages for insert
  with check (auth.uid() = user_id);

create policy "Users can update own landing pages"
  on landing_pages for update
  using (auth.uid() = user_id);

create policy "Users can delete own landing pages"
  on landing_pages for delete
  using (auth.uid() = user_id);

-- Audit logs: Users can view their own audit logs, service role can insert
create policy "Users can view own audit logs"
  on audit_logs for select
  using (auth.uid() = user_id);

create policy "Service role can insert audit logs"
  on audit_logs for insert
  with check (true);

-- ============================================
-- SERVICE ROLE BYPASS POLICIES
-- (for server-side operations using service_role key)
-- ============================================

create policy "Service role full access to documents"
  on documents for all
  using (auth.role() = 'service_role');

create policy "Service role full access to document_chunks"
  on document_chunks for all
  using (auth.role() = 'service_role');

create policy "Service role full access to notes"
  on notes for all
  using (auth.role() = 'service_role');

create policy "Service role full access to note_chunks"
  on note_chunks for all
  using (auth.role() = 'service_role');

create policy "Service role full access to landing_pages"
  on landing_pages for all
  using (auth.role() = 'service_role');

create policy "Service role full access to audit_logs"
  on audit_logs for all
  using (auth.role() = 'service_role');

-- ============================================
-- FUNCTIONS
-- ============================================

-- Vector similarity search function for documents
create or replace function match_documents(
  query_embedding vector(1536),
  match_threshold float default 0.7,
  match_count int default 5
)
returns table (
  id uuid,
  document_id uuid,
  content text,
  metadata jsonb,
  similarity float
)
language plpgsql
as $$
begin
  return query
  select
    dc.id,
    dc.document_id,
    dc.content,
    dc.metadata,
    1 - (dc.embedding <=> query_embedding) as similarity
  from document_chunks dc
  where 1 - (dc.embedding <=> query_embedding) > match_threshold
  order by dc.embedding <=> query_embedding
  limit match_count;
end;
$$;

-- Vector similarity search function for notes
create or replace function match_notes(
  query_embedding vector(1536),
  match_threshold float default 0.7,
  match_count int default 5
)
returns table (
  id uuid,
  note_id uuid,
  content text,
  metadata jsonb,
  similarity float
)
language plpgsql
as $$
begin
  return query
  select
    nc.id,
    nc.note_id,
    nc.content,
    nc.metadata,
    1 - (nc.embedding <=> query_embedding) as similarity
  from note_chunks nc
  where 1 - (nc.embedding <=> query_embedding) > match_threshold
  order by nc.embedding <=> query_embedding
  limit match_count;
end;
$$;

-- ============================================
-- INDEXES
-- ============================================

create index if not exists idx_document_chunks_embedding on document_chunks using ivfflat (embedding vector_cosine_ops) with (lists = 100);
create index if not exists idx_note_chunks_embedding on note_chunks using ivfflat (embedding vector_cosine_ops) with (lists = 100);
create index if not exists idx_documents_user on documents(user_id);
create index if not exists idx_notes_user on notes(user_id);
create index if not exists idx_landing_pages_user on landing_pages(user_id);
create index if not exists idx_audit_logs_user on audit_logs(user_id);
create index if not exists idx_audit_logs_resource on audit_logs(resource_type, resource_id);
create index if not exists idx_notes_tags on notes using gin(tags);
