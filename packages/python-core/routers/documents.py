from fastapi import APIRouter, UploadFile, File, HTTPException
from pydantic import BaseModel
from core.chunking import chunk_document
from core.embeddings import get_embeddings_batch
from core.rag import RAGPipeline
import PyPDF2
import io

router = APIRouter()
rag = RAGPipeline()


@router.post("/process")
async def process_document(file: UploadFile = File(...)):
    try:
        content = await file.read()
        filename = file.filename or "unknown"
        file_type = filename.split(".")[-1].lower()

        if file_type == "pdf":
            pdf_reader = PyPDF2.PdfReader(io.BytesIO(content))
            text = "\n\n".join(
                page.extract_text() for page in pdf_reader.pages if page.extract_text()
            )
        else:
            text = content.decode("utf-8")

        chunks = chunk_document(text, file_type)
        texts = [c["content"] for c in chunks]
        embeddings = get_embeddings_batch(texts)

        results = []
        for chunk_data, embedding in zip(chunks, embeddings):
            chunk_data["embedding"] = embedding
            results.append(chunk_data)

        return {
            "filename": filename,
            "file_type": file_type,
            "chunks_count": len(results),
            "chunks": results,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


class QueryRequest(BaseModel):
    query: str
    top_k: int = 5


@router.post("/query")
async def query_documents(request: QueryRequest):
    try:
        result = rag.query(request.query, top_k=request.top_k)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
