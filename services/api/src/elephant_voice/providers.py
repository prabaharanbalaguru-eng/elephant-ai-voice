from dataclasses import dataclass
from pathlib import Path
from typing import Protocol


@dataclass
class ProviderResult:
    text: str
    language: str
    duration_seconds: float | None = None


class SpeechProvider(Protocol):
    name: str
    is_demo: bool

    def transcribe(self, audio_path: Path, language: str | None, task: str) -> ProviderResult: ...


class DemoProvider:
    name = "demo"
    is_demo = True

    def transcribe(self, audio_path: Path, language: str | None, task: str) -> ProviderResult:
        return ProviderResult(
            text="[DEMO] Audio received. Configure VOICE_PROVIDER=faster_whisper for local speech recognition.",
            language=language or "und",
        )


class FasterWhisperProvider:
    name = "faster-whisper"
    is_demo = False

    def __init__(self, model_size: str = "small", device: str = "auto", compute_type: str = "int8"):
        try:
            from faster_whisper import WhisperModel
        except ImportError as exc:
            raise RuntimeError(
                "faster-whisper is not installed. Install the API with the [local] extra."
            ) from exc
        self.model = WhisperModel(model_size, device=device, compute_type=compute_type)

    def transcribe(self, audio_path: Path, language: str | None, task: str) -> ProviderResult:
        segments, info = self.model.transcribe(
            str(audio_path), language=language, task=task, vad_filter=True
        )
        text = " ".join(segment.text.strip() for segment in segments).strip()
        return ProviderResult(
            text=text,
            language=info.language or language or "und",
            duration_seconds=getattr(info, "duration", None),
        )


def build_provider(settings) -> SpeechProvider:
    if settings.voice_provider == "demo":
        return DemoProvider()
    if settings.voice_provider == "faster_whisper":
        return FasterWhisperProvider(
            model_size=settings.whisper_model,
            device=settings.whisper_device,
            compute_type=settings.whisper_compute_type,
        )
    raise RuntimeError(f"Unsupported VOICE_PROVIDER: {settings.voice_provider}")
