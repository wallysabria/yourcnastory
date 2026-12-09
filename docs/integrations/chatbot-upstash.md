# Chatbot Upstash connection

Owner decision: 2026-12-09. Agency account, Redis Free, Northern California (`us-west-1`), TLS enabled and eviction disabled. Supabase runtime setup is superseded; retain its historical files without executing them.

## Secret scope

`UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` are Secret environment variables in Vercel project yourcnastory, scoped only to Preview branch `phase-06-chatbot`. No NEXT_PUBLIC names, no credentials in Git, no production scope. The server-only wrapper rejects any other environment if credentials are present. Keep the same server-only variables when preparing SiteGround; production access needs a separate activation decision.

## Adapter and verification

The REST transport uses POST with Authorization headers, no URL credentials, no redirects, no caching, a five-second timeout and no automatic retries of uncertain writes. Provider errors are replaced with a generic storage error. A required storage failure blocks a successful chat response.

Every stored turn and its session index share one absolute expiry, twelve calendar months from session start. Input and output are redacted before storage. Existing name detection remains best effort; production redaction acceptance is not established by this storage check. Rate identifiers must be keyed hashes rather than raw visitor IPs.

Rate limits and budgets use atomic Lua scripts. Budgets are integer micro-dollars; reserve a conservative maximum before any future paid call, reconcile once, and retain the reservation when provider cost is uncertain. Real model pricing/caps and the live provider workflow remain pending. The mock provider makes no paid calls.

`node scripts/verify-chatbot-storage.mjs` runs from the build only on the authorized preview branch. It verifies authenticated ping, redacted read/write, record/index expiration, physical deletion, thirty normal requests, concurrent rate enforcement, competing daily/monthly budget reservations, settlement and double-refund protection. Test records/counters use a random verification namespace and expire within ninety seconds; no live visitor data or OpenAI calls are involved. A failed preview check fails the build. Ordinary local/CI/production builds skip this network check.

The private mock endpoint can use the durable adapter when explicitly authorized with its existing server-side test header; ordinary visitors and production cannot use it. No browser-facing storage health endpoint is introduced. Internal review/reporting is still the earlier ephemeral mock and is not production-ready.

## Remaining operating decisions

Free limits may stop storage writes; the app must fail closed rather than bypass logging/budgets. Account inactivity deletion and Free availability are incompatible with an unconditional twelve-month preservation promise. Establish a retention/backup operating plan before making that public commitment; no paid upgrade is authorized. Review access, capacity alerts, usage-spike alerts, and production activation remain pending.
