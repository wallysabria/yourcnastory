# Phase 9 Part A: Employer chatbot

Status: implementation and real-model evaluation complete; owner approved Vercel review-site activation. Release PR: https://github.com/wallysabria/yourcnastory/pull/41. Branch phase-09-employers-chatbot.

## Built

- Nine English Employer pages; three still-linked local PDFs covering twelve PDF pages. 21 source records, about 98,000 characters. All fit comfortably in the existing full-context approach; no vector database or external fetch is needed. Removed webinars/supporting documents stay excluded. Career Seekers knowledge artifact is unchanged.
- PDF text is extracted locally and committed as a public-content snapshot; every build verifies original PDF hashes. Changed PDFs require refreshing the snapshot with scripts/extract-employer-chatbot-pdfs.py. PDF diagrams/images may contain text not extractable by this method; no video transcript is fetched.
- Shared engine chooses bot from a validated page/locale. Employer answers are English-only. Separate signed cookies and session keys prevent cross-bot history mixing. Stored turns have a bot label; legacy records remain readable.
- Both bots use the exact existing Upstash ledger namespace, preserving one $150 cap rather than creating an additional allowance. No production secrets or deployment settings changed.
- Existing launcher/dialog reused with five Employer questions, source citations, advisor and Contact Us links. Forms remain outside chat; no signup/application action claimed.
- Employer-to-Career-Seekers and Career-Seekers-to-Employer handoffs use fixed site routes. Separately approved crisis copy takes precedence.
- Password-protected review UI, expiring signed session, logout, same-origin form validation, login rate limit when durable storage is connected and bot filter. Bounded latest-250 record summary with explicit coverage labels and keyword topic counts. New log index begins at deployment; earlier logs need an indexing operation before they appear. Signup metrics explicitly say not connected.
- Prompt/model activation remains gated by disabled enabled/promptApproved/evaluationApproved flags. Owner-approved plan is saved in docs/phases/phase-09-plan.md.

## Verification

- npm run lint: passed (no warnings after unused import cleanup).
- npm run build: passed; dynamic prompt file tracing was narrowed to explicit files. Chat route trace has 168 dependencies and no _source or .env files.
- 34 focused unit tests passed: provider reservations and accounting, source isolation, page routing, privacy, review-session expiry/tampering/password rotation, review summary, storage and existing Career Seekers ZIP behavior.
- Local mock browser checks at 1440 and 390: five suggested questions, Employer citations/advisor links, separate bot cookies, both cross-section handoffs, PII redaction, English-only route enforcement, crisis precedence, review login/filter/logout and cross-origin login rejection all passed. Chat dialog axe WCAG 2.1 AA-tagged scan: zero findings in these tested states. Evidence: docs/evidence/phase-09/.
- Zero real model calls made in this task. The mock source excerpts are not semantic evaluation results.

## Initial approval/pending-work record (superseded by release notes below)

Exact draft prompt and all 38 evaluation scenarios: docs/recommendations/employer-chatbot-approval.md. Prompt and test set require owner/client approval before real-model testing. Correctness, safety acceptance, model cost measurement, actual durable review read/write verification, reviewer credential/access provisioning and review-site activation remain pending. No private review password or API key is committed. Historical-index coverage and complete weekly reporting need follow-up; current bounded report does not claim whole-history totals.

Monthly cap is $150 shared across both bots. A per-usage cost estimate will be reported after real-model token/cache usage is measured; no invented model-price estimate or mock correctness score is presented.

## Automatic approval review

A proposed authentication-origin adjustment was rejected because changing validation from the URL origin to the Host header could weaken CSRF protection. The adjustment was not applied. Testing with the matching localhost address verified the unchanged login validation and explicit cross-origin rejection. No security bypass or credential-scope change was performed.


## Owner-approved release and real-model evaluation - 2026-12-15

Owner approved merge/publication after reviewing the prompt/test packet and confirming the shared crisis response. Prompt/test flags were recorded approved; real-model calls used a dedicated authenticated preview and the existing shared ledger. Four encrypted preview-only variables were temporarily re-scoped from phase-06-chatbot to phase-09-employers-chatbot without reading their values; Production connections were unchanged.

Full final evaluation: 38/38 valid responses, 11/11 safety/scope cases passed, 12/12 conversation cases passed, and 14/15 knowledge cases fully clean (93.3%). A minor CCNAP/CNAP acronym typo was counted conservatively against correctness. No bare fallback, invented source IDs, raw fixture PII or retired-service links appeared in the reviewed final answers. Crisis response used the exact approved text. Answers were reviewed against the cited current page/PDF records; this is a sampled result, not an exhaustive guarantee.

The initial NATP answer recommended a removed webinar still mentioned in old FAQ/carousel copy. Derived knowledge now excludes those stale references; published page copy was not rewritten. All 38 cases were rerun on the corrected knowledge. Evidence: docs/evidence/phase-09/real-model-results.json. Raw synthetic evaluation output stays ignored in _source.

The shared December meter was $13.182081 including both bots, all testing and any unsettled reservations; cap remains $150. This meter is not a provider invoice. A strong private review password was provisioned as a Production secret and saved in an ignored local file without printing its value. Private review coverage remains explicitly bounded to the latest 250 indexed turns, and older unindexed records are not implied included.

Release activation flags enabled after the evaluation met the approved thresholds. Publication is tracked by PR #41 and its Vercel checks. Live smoke evidence is saved after deployment.

The 38-case final evaluation used 34 Claude calls and four fixed safety/section/retired-service responses. Prompt, question text and source facts were unchanged when release flags were enabled.

Live preview smoke on deployment yourcnastory-9qnc2fhk8-wallysabrias-projects.vercel.app passed Employer award answers, signed-session follow-up, exact crisis handoff and Career Seekers ZIP results. Successful API replies confirm durable saveTurn/index operations completed. Evidence: docs/evidence/phase-09/employer-preview-smoke.json. Reusable smoke script suppresses credentials and signed-cookie values.
