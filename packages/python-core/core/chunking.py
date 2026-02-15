import tiktoken
from typing import Optional


def chunk_text(
    text: str,
    chunk_size: int = 500,
    chunk_overlap: int = 50,
    encoding_name: str = "cl100k_base",
) -> list[str]:
    encoding = tiktoken.get_encoding(encoding_name)
    tokens = encoding.encode(text)
    chunks = []
    start = 0
    while start < len(tokens):
        end = start + chunk_size
        chunk_tokens = tokens[start:end]
        chunk_text = encoding.decode(chunk_tokens)
        chunks.append(chunk_text)
        start += chunk_size - chunk_overlap
    return chunks


def chunk_document(
    text: str,
    file_type: str,
    chunk_size: int = 500,
    chunk_overlap: int = 50,
) -> list[dict]:
    if file_type == "csv":
        return _chunk_csv(text, chunk_size, chunk_overlap)

    paragraphs = text.split("\n\n")
    combined = []
    current = ""
    for para in paragraphs:
        if len(current) + len(para) < chunk_size * 4:
            current += para + "\n\n"
        else:
            if current.strip():
                combined.append(current.strip())
            current = para + "\n\n"
    if current.strip():
        combined.append(current.strip())

    all_chunks = []
    for i, section in enumerate(combined):
        text_chunks = chunk_text(section, chunk_size, chunk_overlap)
        for j, chunk in enumerate(text_chunks):
            all_chunks.append({
                "content": chunk,
                "metadata": {
                    "section_index": i,
                    "chunk_index": j,
                    "file_type": file_type,
                },
            })
    return all_chunks


def _chunk_csv(text: str, chunk_size: int, chunk_overlap: int) -> list[dict]:
    lines = text.strip().split("\n")
    header = lines[0] if lines else ""
    chunks = []
    current_lines = [header]
    for line in lines[1:]:
        current_lines.append(line)
        if len("\n".join(current_lines)) > chunk_size * 4:
            chunks.append({
                "content": "\n".join(current_lines),
                "metadata": {"file_type": "csv"},
            })
            current_lines = [header]
    if len(current_lines) > 1:
        chunks.append({
            "content": "\n".join(current_lines),
            "metadata": {"file_type": "csv"},
        })
    return chunks
