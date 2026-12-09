# QA feedback round 1 — 2026-12-01

Branch: `codex/qa-feedback-round-01`. Source workbook remains unchanged.

## Changes

- Applied the approved copy, punctuation, resource and Spanish link corrections through a shared extraction/parity policy.
- Added `/contact-us/` with the two approved email addresses. English menus and footer Contact Us headings lead there. Spanish header/homepage Employer entry points are removed; Spanish footer Employer links lead to the English pages.
- Retired `/cnap-employer-signup/` with direct 301s to `/train-and-gain/`, including existing retired-language aliases, and updated application/signup CTAs.
- Imported `/in-demand/`, `/purpose/`, `/es/carreras-en-demanda/`, and `/es/vocacion/` from captured rendered public copy. All four are noindex and excluded from search-engine sitemaps. Direct URLs remain available.
- Kept videos in click-to-load lightboxes, including Community Resources and the Employer Resources Vimeo video. Added the requested Matt video to the Train and Gain hero. Playback requests autoplay only after user activation; browser policies may still require another tap. Escape/close unmounts the player and restores focus.
- Updated the CUSP timeline, Spanish toolkit preview/download, nursing resource links, FAQ answer-link behavior, career information cells, play controls and Employer benefits layout.
- Preserved the already-published logo and carousel changes, original uploads, frozen metadata titles/descriptions, and preview privacy/indexing gates.

## Workbook reconciliation

Row numbers refer to Excel worksheet rows, not sequential issue numbers.

| Worksheet | Rows | Disposition |
|---|---|---|
| Career Seekers English | 5, 10, 18, 32 | Already resolved by published carousel/logo work |
| Career Seekers English | 6 | Superseded by owner-approved application retirement |
| Career Seekers English | 7–9, 11–14, 16–17, 19, 21–31 | Implemented in this QA branch |
| Career Seekers English | 15 | Current provider heading already has CNA and the question mark; preserved |
| Career Seekers English | 20 | Empty education cell removed; Social Services certification replacement URL pending |
| Career Seekers Spanish | 5–9, 12–19, 21–23 | Implemented with the owner's clarifications |
| Career Seekers Spanish | 10 | Superseded by owner-approved visible carousel arrows and shared motion control |
| Career Seekers Spanish | 11 | Already resolved by published logo work |
| Career Seekers Spanish | 20 | Social Services certification replacement URL pending |
| Employers | 5–6, 9–14, 16, 18–19, 21–23 | Implemented, including duplicate signup/link notes |
| Employers | 7, 24 | Owner chose lightboxes; inline-playback proposal not applied |
| Employers | 8, 15, 17, 20, 26 | Already resolved by published carousel work |
| Employers | 25 | Live form testing pending final Mailchimp/form setup; no live data submitted |

## Verification

- Exact content/media verification: 53/53 pages passed (`scripts/verify-content.mjs`).
- Lint and production build passed.
- Complete regression run: 175 passed, one benefits-layout check failed. After fixing that layout, all 39 affected Employer/QA checks passed. No unresolved test failures; see `qa-feedback-round-01/verification.json`.
- Preview URL: https://yourcnastory-git-codex-qa-feedback-cae251-wallysabrias-projects.vercel.app (PR #33).
- Six desktop/mobile screenshots: `qa-feedback-round-01/images/`; viewport checks are recorded in `qa-feedback-round-01/screenshots.json`.
- D-004 remains applicable: inherited contrast and the two source-style Awards inline-link cues are reported in the full axe attachments, not represented as a clean WCAG pass. New functional/layout checks must pass.

## Pending

- Owner-specified Social Services Designee Certification replacement URL.
- Live Mailchimp/final Employer form testing, separately pending integration setup.
- Merge/publication approval after preview review. No WordPress, DNS, account settings or live tracking changes were made.

## Publication approval and combined verification — 2026-12-03

Owner approved lint, merge and publication after reviewing the workbook/publication reconciliation. Merged current main (including tracking PR #34 and MNTN mock coverage) into this QA branch without conflicts. Lint and production build passed; the complete combined suite passed **181/181** locally. Build/search includes 53 pages. Unrelated checklist edits, chatbot drafts and inventory reports remain outside this PR.

The application retirement, contact page, four campaign pages and the implemented workbook corrections are approved for Vercel publication. The existing Social Services replacement URL and live final form testing remain pending. No GTM publication, live analytics activation, live form submission, WordPress edit or DNS change is included. Final public-alias checks follow the merge/deployment.
