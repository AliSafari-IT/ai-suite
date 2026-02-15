from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from core.embeddings import get_embedding
from core.rag import RAGPipeline

router = APIRouter()
rag = RAGPipeline(table_name="note_chunks")


class NoteProcessRequest(BaseModel):
    content: str
    note_id: str


class NoteSearchRequest(BaseModel):
    query: str
    top_k: int = 5


class NoteSummarizeRequest(BaseModel):
    content: str


@router.post("/process")
async def process_note(request: NoteProcessRequest):
    try:
        embedding = get_embedding(request.content)
        return {
            "note_id": request.note_id,
            "embedding": embedding,
            "dimensions": len(embedding),
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/search")
async def search_notes(request: NoteSearchRequest):
    try:
        results = rag.search(request.query, top_k=request.top_k)
        return {"results": results}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/summarize")
async def summarize_note(request: NoteSummarizeRequest):
    try:
        from core.embeddings import get_openai_client

        client = get_openai_client()
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {
                    "role": "system",
                    "content": "Summarize the following note concisely. Also suggest relevant tags.",
                },
                {"role": "user", "content": request.content},
            ],
            temperature=0.3,
        )
        return {"summary": response.choices[0].message.content}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
