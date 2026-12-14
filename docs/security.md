# Security and Privacy

## Current controls
- Temporary audio files are removed after request completion.
- Uploads are streamed in bounded chunks with a configurable maximum size.
- Known audio media types and file suffixes are checked.
- CORS is configurable; credentials are disabled in the starter.
- Demo provider does not persist audio or transcript content.

## Limitations
This is not a production security boundary. Authentication, tenant isolation, authorization, rate limiting, malware scanning, persistent audit, key management and encrypted transcript storage are not implemented. Do not expose this service to the public internet as-is.

## Required before production
1. OIDC/OAuth2 with short-lived access tokens and secure refresh handling.
2. Tenant-scoped authorization on every object and query; deny by default.
3. TLS, managed secrets, key rotation and encrypted storage.
4. Per-user and per-tenant quotas, rate limits and concurrency limits.
5. Content validation, decompression limits and isolated worker execution.
6. Consent, retention, deletion, export and data residency controls.
7. No raw audio/transcript logging by default; redact diagnostics.
8. Threat modelling for prompt injection, malicious media metadata and model supply chain.
9. Dependency/container scanning, SBOM, signed releases and reproducible builds.
10. Independent penetration test and privacy review.

Always disclose whether processing is on-device, private cloud or third-party cloud. Ask before uploading audio to a cloud provider. Keep audio retention off by default.
