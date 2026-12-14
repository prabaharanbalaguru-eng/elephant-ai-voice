# Elephant AI Voice

**Speak naturally. Create intelligently. Work effortlessly.**

Elephant AI Voice is a local-first, multilingual voice productivity platform. This repository starts with a maintainable foundation for a cross-platform desktop client, a web workspace, and a modular speech API.

> **Delivery status:** foundation scaffold. The API, demo transcription provider, language catalogue, frontend workspace, container setup, and tests are included in this first implementation. Production authentication, tenant isolation, billing, native microphone/hotkey integration, and validated model packaging are staged work—not claimed as complete.

## Product goals

- Voice capture and transcription with local-first processing.
- Major global and Indian languages, with language/model capability metadata.
- Transcript editing, copy/export, and AI-assisted formatting.
- Pluggable speech providers so local and hosted engines can be added without changing the UI.
- Desktop-first experience with a web workspace and an API boundary suitable for mobile clients.
- Enterprise controls: identity, tenant isolation, audit, retention, policy and private deployment.

## Architecture

```text
apps/
  web/                 React + TypeScript workspace
services/
  api/                 FastAPI REST API and speech provider abstraction
packages/
  shared/              Shared contracts and language metadata
docs/
  architecture.md
  roadmap.md
  security.md
infra/
  docker-compose.yml
```

The initial API uses a deterministic demo provider by default so the application can be started without downloading a speech model. Set `VOICE_PROVIDER=faster_whisper` and install the optional dependency to enable local model inference. Model downloads and runtime requirements are described in the API documentation.

## Quick start (Docker)

Requirements: Docker Desktop / Docker Engine with Compose.

```bash
git clone https://github.com/prabaharanbalaguru-eng/elephant-ai-voice.git
cd elephant-ai-voice
docker compose -f infra/docker-compose.yml up --build
```

- Web workspace: http://localhost:5173
- API docs: http://localhost:8000/docs
- Health: http://localhost:8000/health

## Local development

### API

```bash
cd services/api
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
pip install -e ".[dev]"
uvicorn elephant_voice.main:app --reload --port 8000
```

### Web

```bash
cd apps/web
npm install
npm run dev
```

Set `VITE_API_BASE_URL=http://localhost:8000` in `apps/web/.env.local` if the API is hosted elsewhere.

## Transcription API

`POST /v1/transcriptions` accepts multipart audio under `file`, optional `language` (BCP-47/base language code), and `task` (`transcribe` or `translate`). It returns a transcript object with provider metadata and timing. The demo provider returns a clearly marked sample result; do not treat it as actual speech recognition.

For local inference:

```bash
cd services/api
pip install -e ".[local]"
VOICE_PROVIDER=faster_whisper \
  WHISPER_MODEL=small \
  uvicorn elephant_voice.main:app --reload
```

The first run may download model weights. Review the model's own license and distribution terms before bundling or redistributing it.

## Supported language catalogue

The catalogue includes English, Hindi, Tamil, Telugu, Kannada, Malayalam, Bengali, Marathi, Gujarati, Punjabi, Urdu, Arabic, Chinese, Japanese, Korean, French, German, Spanish, Portuguese, Italian, Dutch, Russian, Turkish, Indonesian, Thai, Vietnamese and Swahili. Actual speech quality depends on the selected model/provider; catalogue presence is not a claim of equal model support.

## Quality checks

```bash
cd services/api
pip install -e ".[dev]"
pytest
```

```bash
cd apps/web
npm ci
npm run build
```

## Security and privacy baseline

- Demo provider does not persist uploaded audio.
- Upload size and content-type checks are enforced at the API boundary.
- Do not expose this starter publicly without TLS, authentication, rate limiting, quotas, secure secret management and tenant-scoped authorization.
- Local model mode is designed to process audio on the host. Confirm all model/runtime network behavior in your deployment.
- See [Security](docs/security.md).

## Roadmap

See [Roadmap](docs/roadmap.md) and [Architecture](docs/architecture.md). The next engineering increments are identity and tenant isolation, real-time streaming, native desktop capture/hotkeys, provider evaluation, observability, and release hardening.

## License

This repository is licensed under GNU GPL v3. See [LICENSE](LICENSE). Third-party models, engines, fonts and dependencies may have separate terms; those terms remain applicable.

## Product identity

Elephant AI Voice is part of the Elephant AI product family. The repository name and application display name are Elephant AI Voice.
