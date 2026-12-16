# Feedback tracker 5 — CUSP course details

Reviewed all three worksheets of the owner-provided Tracker-5 workbook. English: 27 notes; Spanish: 18; Employer: 30. Relative to Tracker-4, only Employer rows 34 and 35 add written requests, with matching screenshots at G34/G35. No workbook edits.

Owner confirmed on 2026-12-16 that Level IV supervisor training costs $359, correcting workbook row 34's $35. Both additions approved in chat.

## Changes

- /cusp-upskilling/: two compact CNA Modules and Supervisor Modules time/cost tables appended inside the existing CNA Micro-Certification/Training introduction, immediately after its existing paragraph. CNA II 3h/$99, III 16h/$149, IV 8h/$159; supervisor II 1h/$99, III 1h/$99, IV 8h/$359.
- /faqs/: final question in the CUSP section, exactly: “How long do the various upskilling courses take for both students and instructors?” Answer lists the approved CNA/supervisor durations for levels II–IV. Existing costs FAQ retains $359.
- Shared content/employers/cusp-courses.json holds approved figures and FAQ copy. Existing extraction/parity policy applies the additions idempotently. FAQ content record updates; Employer chatbot knowledge rebuild includes the new duration answer and confirmed $359 price. No paid model request needed or performed.
- English Employer content only. Other page copy, URLs, language behavior, forms, alt-1 and integrations unchanged.

## Verification

- npm run lint: passed.
- npm run build: passed after correcting a nullable-parent assertion in the browser test.
- npm run format:check: passed.
- npm run content:verify: 53/53 passed.
- Repeated node scripts/apply-qa-feedback.mjs: changed: [] (no duplicate additions).
- Targeted round-5 browser checks: 2/2 passed at 1440 and 390px. Checks both tables and values, FAQ keyboard expansion, placement as final CUSP question, unique new FAQ IDs and no horizontal overflow.
- Screenshots visually inspected: docs/evidence/qa-feedback-round-05/.
- Employer knowledge artifact contains the new duration answer and $359 references; no external knowledge or service added.

Separate branch codex/qa-feedback-round-05. Review preview only; not merged/published to the shared review site.
