export interface Document {
  id: string;
  title: string;
  content: string;
  file_type: string;
  user_id: string;
  created_at: string;
  updated_at: string;
}

export interface DocumentChunk {
  id: string;
  document_id: string;
  content: string;
  embedding: number[];
  metadata: Record<string, unknown>;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  summary?: string;
  tags: string[];
  user_id: string;
  created_at: string;
  updated_at: string;
}

export interface LandingPage {
  id: string;
  business_idea: string;
  hero_title: string;
  hero_subtitle: string;
  features: Feature[];
  color_palette: string[];
  seo_title: string;
  seo_description: string;
  html_content?: string;
  user_id: string;
  created_at: string;
}

export interface Feature {
  title: string;
  description: string;
  icon?: string;
}

export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface SearchResult {
  id: string;
  content: string;
  similarity: number;
  metadata: Record<string, unknown>;
}
