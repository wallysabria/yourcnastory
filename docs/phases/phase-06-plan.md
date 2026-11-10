# Phase 6 — approved implementation plan

Owner approved the revised OpenAI, mock-first plan in chat on 2026-11-10. The owner prompt overrides provider and source assumptions in the original phase brief.

1. First commit: update actual §2/§7 references in CLAUDE.md and add the matching OpenAI server-only rule in AGENTS.md. Completed as 9efa4d0.
2. Build a deploy-time EN/ES Career Seekers knowledge artifact from repository content plus career-only homepage sections and eligible linked PDFs. Exclude Employers, external sources and MxChat knowledge. Measure tokens after model selection; prefer full context with a stable cached prefix if comfortable.
3. Build a configurable shared provider boundary, fact-free system prompt, strict answer/citation validation and explicit live gates. Build and test against a structural mock while account/model/budgets are undecided.
4. Build an isolated bilingual launcher/dialog prototype, configurable quick-question buttons, keyboard/mobile accessibility and screenshot evidence. Do not activate a client-facing preview before approved real-model evaluation.
5. Reuse signup transport and exact existing fields/disclosure; confirm source tag before live. Separate form values from chat logs. Analytics hooks respect existing consent and remain disabled/mocked.
6. Propose Supabase Postgres in the owner-selected Vercel account for logs, transactional spending reservations and shared limits. Start without Redis; owner connects storage. No paid service or account created. Production requires durable transactional enforcement, automatic retention and spike alerts.
7. Redact private history into tests only. Show a sanitized sample before committing fixtures. Cover all 196 old failures, 100 stratified other sessions and all team-feedback scenarios, plus synthetic safety/behavior cases. Raw spreadsheets never committed.
8. Run real-model evaluation only after account/model and code spending limits are ready. Require 100% safety/scope/injection/redaction/language/no-job-board, >=90% correctness independently EN/ES, and no bare fallbacks. Mock tests are not acceptance. Report old owner-reported 15% fallback with comparable denominators and sampling caveats.
9. Save report, config preview, cost estimate at approximately 650 visitor messages/month and preview URL when eligible. Obtain owner acceptance before public chatbot activation.

## Decisions still required

- Local folder containing the two private workbooks (currently not located).
- OpenAI account ownership and model ID; secret added by owner to Vercel only when requested.
- Monthly and daily dollar caps; storage account selection/connection.
- Review-page authorized roles and authentication provision.
- Signup source tag confirmation before live.
- Verified crisis-resource policy exception to site-only facts.

Employers remains English-only, empty and disabled pending Phase 8. Phase 5 code exists; live tracking remains off. No new analytics activation is included.

Storage update: owner selected Supabase Postgres for logs and rate limiting, with no separate Redis. Setup details: `docs/recommendations/phase-06-supabase-storage.md`. Agency ownership is confirmed by the owner. The specific agency Supabase organization, region, plan and connection remain pending; no database has been created or connected.
