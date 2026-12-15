# Phase 9 Part A: Employer chatbot plan

Owner approved 2026-12-15 in chat. Scope: English-only chatbot for the existing Employer section, using the Phase 6 engine, current Anthropic account/model, Upstash storage and a combined $150 UTC-calendar-month cap.

- Reuse the current launcher, dialog, provider adapter, redaction and budget safeguards.
- Build a separate deploy-time knowledge artifact from nine Employer pages and their three still-linked local PDFs. Hash-check PDF text snapshots and fail builds when source bytes change until extraction is refreshed. No external fetches or removed webinar content.
- Select bot from validated page/locale on the server. Keep histories separate; tag logs by bot; keep the existing shared ledger namespace.
- Add Employer suggested questions and advisor/contact navigation. Existing forms are outside chat. Update Career Seekers handoffs to the live English Employer section.
- Provide a password-protected review page filterable by bot. Clearly label coverage of bounded summaries and any unindexed historical data.
- Show the exact Employer prompt and synthetic evaluation set for owner/client approval before model use. Implement and test against mocks meanwhile.
- Run meaningful shared safeguards and UI checks; then real-model correctness/safety evaluation after prompt/test approval. Present release evidence before activation.

Employer pages remain English-only; earlier Phase 9 EN/ES/external-source language is superseded by owner decisions. This approved task covers the chatbot; no page copy, metadata, URL or unrelated phase changes are authorized by it.
