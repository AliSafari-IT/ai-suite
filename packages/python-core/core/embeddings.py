import openai
import os
from typing import Optional


def get_openai_client() -> openai.OpenAI:
    return openai.OpenAI(api_key=os.getenv("OPENAI_API_KEY"))


def get_embedding(
    text: str,
    model: str = "text-embedding-3-small",
    client: Optional[openai.OpenAI] = None,
) -> list[float]:
    if client is None:
        client = get_openai_client()
    response = client.embeddings.create(input=[text], model=model)
    return response.data[0].embedding


def get_embeddings_batch(
    texts: list[str],
    model: str = "text-embedding-3-small",
    client: Optional[openai.OpenAI] = None,
) -> list[list[float]]:
    if client is None:
        client = get_openai_client()
    response = client.embeddings.create(input=texts, model=model)
    return [item.embedding for item in response.data]
