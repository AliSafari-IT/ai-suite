import os
from typing import Optional
from supabase import create_client, Client
from .embeddings import get_embedding, get_openai_client
import openai


class RAGPipeline:
    def __init__(
        self,
        supabase_url: Optional[str] = None,
        supabase_key: Optional[str] = None,
        table_name: str = "document_chunks",
    ):
        self.supabase: Client = create_client(
            supabase_url or os.getenv("SUPABASE_URL", ""),
            supabase_key or os.getenv("SUPABASE_SERVICE_ROLE_KEY", ""),
        )
        self.table_name = table_name
        self.openai_client = get_openai_client()

    def search(
        self,
        query: str,
        top_k: int = 5,
        filter_metadata: Optional[dict] = None,
    ) -> list[dict]:
        query_embedding = get_embedding(query, client=self.openai_client)
        result = self.supabase.rpc(
            "match_documents",
            {
                "query_embedding": query_embedding,
                "match_threshold": 0.7,
                "match_count": top_k,
            },
        ).execute()
        return result.data or []

    def generate_answer(
        self,
        query: str,
        context_chunks: list[dict],
        system_prompt: Optional[str] = None,
    ) -> str:
        context = "\n\n---\n\n".join(
            [chunk.get("content", "") for chunk in context_chunks]
        )
        messages = [
            {
                "role": "system",
                "content": system_prompt
                or "You are a helpful assistant. Answer based on the provided context. If the answer is not in the context, say so.",
            },
            {
                "role": "user",
                "content": f"Context:\n{context}\n\nQuestion: {query}",
            },
        ]
        response = self.openai_client.chat.completions.create(
            model="gpt-4o-mini",
            messages=messages,
            temperature=0.3,
        )
        return response.choices[0].message.content or ""

    def query(self, question: str, top_k: int = 5) -> dict:
        chunks = self.search(question, top_k=top_k)
        answer = self.generate_answer(question, chunks)
        return {
            "answer": answer,
            "sources": chunks,
        }
