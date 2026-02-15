from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="AI Apps Python Service", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001", "http://localhost:3002"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health():
    return {"status": "ok"}


from routers import embeddings, documents, notes

app.include_router(embeddings.router, prefix="/api/embeddings", tags=["embeddings"])
app.include_router(documents.router, prefix="/api/documents", tags=["documents"])
app.include_router(notes.router, prefix="/api/notes", tags=["notes"])
