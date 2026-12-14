from datetime import datetime, timezone
from pydantic import BaseModel, Field


class Language(BaseModel):
    code: str
    name: str
    native_name: str
    direction: str = "ltr"


class TranscriptionResult(BaseModel):
    id: str
    text: str
    language: str
    task: str
    provider: str
    is_demo: bool = False
    duration_seconds: float | None = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class ErrorResponse(BaseModel):
    detail: str
