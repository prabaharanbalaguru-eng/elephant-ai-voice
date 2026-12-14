# Product Roadmap

## Phase 0 — Foundation (current)
- [x] React voice workspace with browser recording and file upload
- [x] FastAPI health, languages and transcription endpoints
- [x] Demo provider and optional faster-whisper adapter
- [x] Docker development stack and API tests
- [ ] CI execution and verified builds on clean runners

## Phase 1 — Speech core
- Native desktop audio capture, global hotkeys and text insertion.
- Integrate whisper.cpp as embedded provider and Parakeet adapter.
- Streaming transcription, VAD, cancellation and recoverable model downloads.
- Language/model capability matrix and reproducible accuracy/latency benchmarks.
- Regression tests for Indian English and supported Indian languages.

## Phase 2 — AI productivity
- Deterministic punctuation and normalization.
- Raw, email, chat, notes and code modes.
- Local LLM integration with preserve-facts constraints.
- Translation, summarization and user-editable vocabulary.
- User approval for external application actions.

## Phase 3 — Enterprise
- OIDC, workspaces, tenant isolation, RBAC and audit events.
- Admin console, policy management, retention and export/delete.
- Private deployment, model governance and observability.
- Usage quotas, metering and billing.

## Phase 4 — Platform expansion
- macOS and Linux desktop validation; Android and iOS clients.
- Secure sync and user-controlled transcript history.
- Offline model packs and language-specific quality improvements.

Release gate: functional tests, security review, accessibility checks, platform validation, performance measurements and documentation. A local demo is not a production release.
