import os
import tempfile
import uuid
from pathlib import Path

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from .config import get_settings
from .languages import LANGUAGES
from .providers import build_provider
from .schemas import TranscriptionResult

settings = get_settings()
app = FastAPI(title=settings.app_name, version="0.1.0", description="Speech services for Elephant AI Voice.")
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "Authorization"],
)

ALLOWED_TYPES = {
    "audio/wav", "audio/x-wav", "audio/mpeg", "audio/mp3", "audio/mp4",
    "audio/x-m4a", "audio/ogg", "audio/webm", "audio/flac", "application/octet-stream",
}
ALLOWED_SUFFIXES = {".wav", ".mp3", ".m4a", ".mp4", ".ogg", ".webm", ".flac", ".mpeg"}


@app.get("/health")
def health():
    return {"status": "ok", "service": "elephant-ai-voice-api", "environment": settings.app_env}


@app.get("/v1/languages")
def list_languages():
    return {"items": [language.model_dump() for language in LANGUAGES]}


@app.post("/v1/transcriptions", response_model=TranscriptionResult)
async def create_transcription(
    file: UploadFile = File(...),
    language: str | None = Form(default=None),
    task: str = Form(default="transcribe"),
):
    if task not in {"transcribe", "translate"}:
        raise HTTPException(status_code=422, detail="task must be 'transcribe' or 'translate'")
    suffix = Path(file.filename or "").suffix.lower()
    if file.content_type not in ALLOWED_TYPES and suffix not in ALLOWED_SUFFIXES:
        raise HTTPException(status_code=415, detail="Unsupported audio file type")
    max_bytes = settings.max_upload_mb * 1024 * 1024
    temp_path: Path | None = None
    size = 0
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix or ".audio") as temp:
            temp_path = Path(temp.name)
            while chunk := await file.read(1024 * 1024):
                size += len(chunk)
                if size > max_bytes:
                    raise HTTPException(status_code=413, detail="Audio exceeds configured upload limit")
                temp.write(chunk)
        provider = build_provider(settings)
        result = provider.transcribe(temp_path, language, task)
        return TranscriptionResult(
            id=str(uuid.uuid4()),
            text=result.text,
            language=result.language,
            task=task,
            provider=provider.name,
            is_demo=provider.is_demo,
            duration_seconds=result.duration_seconds,
        )
    except HTTPException:
        raise
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    finally:
        if temp_path and temp_path.exists():
            os.unlink(temp_path)
        await file.close()
