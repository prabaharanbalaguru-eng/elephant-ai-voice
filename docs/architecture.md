# Architecture

## Principles
- Local-first processing where the selected platform and model support it.
- Provider independence: clients use stable API contracts; speech engines implement a provider interface.
- Explicit data lifecycle: audio is temporary by default; transcript persistence is opt-in future work.
- Shared domain contracts across desktop, web and mobile.
- Server-side tenant authorization before any multi-user release.

## Components
- Clients: React workspace (current), Tauri desktop shell and mobile clients (planned).
- API: FastAPI health, language catalogue and transcription endpoints.
- Providers: demo provider (current), faster-whisper adapter (optional), whisper.cpp and Parakeet adapters (planned).
- AI orchestration: deterministic normalization first; LLM formatting and translation behind explicit user actions.
- Storage: no persistent audio or transcript store in this scaffold. PostgreSQL is planned for accounts, preferences, consent and user-approved history.

## Request lifecycle
1. Client obtains microphone permission or user selects an audio file.
2. Client posts multipart audio, language and task to `/v1/transcriptions`.
3. API validates task, media type and upload size.
4. Configured provider processes the temporary file.
5. API deletes temporary upload in a finally block and returns transcript metadata.
6. Client displays editable text for user review and copying.

Do not expose this starter to public production traffic until authentication, authorization, quotas, TLS, abuse controls, monitoring and disaster recovery are implemented and tested.
