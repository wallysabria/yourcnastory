# Phase 6 — Supabase Postgres setup proposal

Status: provider selected by owner; setup proposed, not provisioned or connected. Supersedes the earlier Neon recommendation. No Redis, vector database or browser database access.

## Ownership and environments

Owner created the dedicated agency-owned Supabase project **QCHF-Chatbot**, ID `ktntsyxdeleoseidakjt`, on the **Free** plan, region reported as **Americas**. Exact region code is still needed. Use this project for production, connected only to the YourCNAStory Vercel project's Production environment. Supabase organization ownership is separate from Vercel team ownership. Owner selected agency ownership in chat. Create the project in the agency’s Supabase organization, with agency-controlled billing and administrator access. The specific Supabase organization and Vercel project/environment connection remain to be supplied by the owner.

Keep ordinary previews on the existing ephemeral mock adapter. If durable staging is needed later, use a separate Supabase project and preview-scoped credentials; never connect arbitrary PR previews to production logs or spending records. Choose a US region close to the actual Vercel function region after confirming it.

## Connection and access

Use the Supabase transaction pooler from Vercel's Node.js server routes, with TLS verification, small per-instance connection pools, bounded query/connection timeouts and prepared statements disabled for transaction pooling. Proposed driver: `pg` (node-postgres), for explicit transactions and parameterized SQL; no dependency installed yet. Verify current driver/pooler compatibility when implementing.

Keep chat tables in a private, non-exposed `chatbot` schema. Disable the Data API if this dedicated project does not need it. Revoke anonymous/public access; give a dedicated runtime database role only the grants needed for chat operations and a separate read-only role for review queries. Do not use the database-owner role for runtime requests. Connection details remain server-only; no NEXT_PUBLIC variables, anonymous browser client or broad service-role key is required for this design.

Proposed Vercel secret names (names only; not created):

- `CHAT_DATABASE_URL`: pooled runtime-role connection URL.
- `CHAT_REVIEW_DATABASE_URL`: pooled read-only role for authenticated review endpoints.
- `CHAT_SESSION_SECRET`: session signing key.
- `CHAT_VISITOR_HASH_SECRET`: HMAC key for short-lived abuse counters; never store raw IP addresses.

Administrative migration credentials stay outside the deployed app. Owner connects the project and sets secrets directly in Vercel; do not paste credentials into chat.

## Tables and data flow

- `sessions`: opaque ID, locale, validated page, created/expiry times; no name/email/phone/ZIP/IP fields.
- `messages`: redacted question and reply, cited source IDs, outcome, topic, model/knowledge versions, token usage and latency. Redact before any persistent write, including error paths. Session creation must also be durable, even before a reply succeeds.
- `signup_events`: session ID and timestamp only; existing signup route handles form values separately.
- `rate_windows` and `request_leases`: atomic per-session/per-visitor counters, conversation turn counts and expiring in-flight leases shared across Vercel instances.
- `spend_periods` and `spend_reservations`: integer micro-dollar daily/monthly counters, request idempotency keys, approved model price version, reserved/actual usage and reconciliation state.
- `alerts`: minimal operational counts/status, never message content or signup details.

One short transaction atomically checks both visitor/session limits, increments counters, acquires an in-flight lease and reserves the maximum possible model charge under both daily/monthly caps. Use row locks or conditional updates in a consistent order; a separate SELECT followed by an unguarded UPDATE is insufficient. Commit before making the model request; never hold database locks during a network model call.

Settle actual usage once using an idempotency key. Unknown/ambiguous provider outcomes keep their spending reservation until reconciled, rather than refunding automatically and risking overspend. Releasing an expired in-flight lease must not release an unresolved spending reservation. Missing prices/caps, database errors or reservation failure block the model call and return the localized unavailable/contact response.

Starting normal-use limits remain 60 user turns per session, 120 requests/hour per visitor and one in-flight request per session, subject to test evidence. Preview tester bypass cannot bypass production spending controls. The existing thirty-question mock test is not proof of distributed database enforcement.

## Retention, review and maintenance

Use Supabase Cron (`pg_cron`) for hourly deletion of expired redacted transcripts and dependent events after 12 calendar months; exclude expired rows immediately from review queries. Rate counters and visitor hashes have a much shorter expiry (proposed 48 hours after window close); request leases expire promptly. Aggregate spending accounting must not retain message text. Test leap-day/calendar-month behavior and cascade deletion. Backups follow a separately documented provider retention policy; deleting active rows does not imply immediate deletion from backups.

The review page remains authenticated in Next.js, with a read-only database role, authorized owner-selected reviewers, no public CSV URL, no-store responses and formula-safe exports. It reports weekly sessions/messages, topics, outcomes, language split and signup events. Reviewer identities/authentication are still a decision gate; selecting Postgres does not grant review access.

Check cleanup-job health, database usage and request/usage spikes; select an alert destination with the owner before sending notifications. Alerts contain counts and operational status only.

## Cost and owner connection steps

As checked 2026-11-10, Supabase Free lists 500 MB database storage and pauses after one week of inactivity; suitable for development evaluation, not an assurance of uninterrupted service. Pro starts at $25/month, with additional usage/project costs possible. Recommend considering Pro for launch reliability and backup requirements, but do not provision, upgrade or authorize a paid plan without the owner's choice. Supabase charges are separate from Vercel and OpenAI; an OpenAI code spend cap does not cap database billing.

1. Agency ownership is confirmed. Confirm the agency Supabase organization, region and plan; create/connect the dedicated project there.
2. After the setup is accepted, prepare reviewable SQL migrations, least-privilege roles, cleanup job and durable adapter. No schema has been applied yet.
3. Owner installs server-only secrets into the intended Vercel environment; do not send their values in chat.
4. Verify connectivity, deny public access, test concurrent limits/spend reservations and cleanup against synthetic data, then test authenticated review and outage handling. Mocks remain the default until these checks and the real-model acceptance gates pass.

## Official references

- [Serverless database connections and transaction pooling](https://supabase.com/docs/guides/database/connecting-to-postgres)
- [Securing or disabling the Data API](https://supabase.com/docs/guides/api/securing-your-api)
- [Supabase Cron](https://supabase.com/docs/guides/cron)
- [Current pricing](https://supabase.com/pricing)

Owner-run foundation SQL and connection steps are prepared in `docs/recommendations/phase-06-supabase-connect.md`. No remote SQL was executed; restricted roles remain NOLOGIN until the transactional adapter is ready.
