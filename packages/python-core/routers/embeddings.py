from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from pydantic import BaseModel
from core.embeddings import get_embedding, get_embeddings_batch
from core.chunking import chunk_text

router = APIRouter()


class EmbeddingRequest(BaseModel):
    text: str
    model: str = "text-embedding-3-small"


class EmbeddingBatchRequest(BaseModel):
    texts: list[str]
    model: str = "text-embedding-3-small"


class ChunkRequest(BaseModel):
    text: str
    chunk_size: int = 500
    chunk_overlap: int = 50


@router.post("/embed")
async def create_embedding(request: EmbeddingRequest):
    try:
        embedding = get_embedding(request.text, model=request.model)
        return {"embedding": embedding, "dimensions": len(embedding)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/embed-batch")
async def create_embeddings_batch(request: EmbeddingBatchRequest):
    try:
        embeddings = get_embeddings_batch(request.texts, model=request.model)
        return {"embeddings": embeddings, "count": len(embeddings)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/chunk")
async def chunk(request: ChunkRequest):
    chunks = chunk_text(request.text, request.chunk_size, request.chunk_overlap)
    return {"chunks": chunks, "count": len(chunks)}
