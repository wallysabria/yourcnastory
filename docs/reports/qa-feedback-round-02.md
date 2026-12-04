# Updated QA tracker — round 2

Date: 2026-12-04. Branch: `codex/qa-feedback-round-02`.
Source: owner-provided QCHF-Website_Migration_Feedback Tracker-2.xlsx, all three worksheets reviewed. The workbook completion checkboxes describe the team's review state, not necessarily the currently published implementation.

## Scope and decisions

Owner approved proceeding after clarifying the two named Employer Resources removals. Spanish carousel arrow removal and the other three unconfirmed video removals stay on hold. Existing full-screen, click-to-load video behavior stays in place. Do not submit live forms or enable production tracking during review.

## Changes in this round

| Worksheet / row | Result |
|---|---|
| Career Seekers Site (English), 7 | Support Services description uses natural left-aligned wrapping; wording unchanged. Exact words per line remain responsive to screen width. |
| English, 28 | FAQ uses official Earn and Learn name; FAQ structured data matches visible copy. |
| English, 29 and 31 | Play trigger and imported wrappers maintain a round 56px control at desktop/mobile widths. |
| English, 30 | Corrected to “I am looking for CNA training.”; campaign provider buttons point to the finder. |
| English, 31 | Both Purpose provider buttons point to the finder. |
| English, 32 | Timeline images retained; image download interaction and separate download link removed. Original uploads retained. |
| Career Seekers Site (Spanish), 11 | Nonlinked benefit headings no longer show misleading underline hover styling. Actual links retain their interaction. |
| Spanish, 15 | Career title links use visible brand-blue link styling. |
| Spanish, 20 | Timeline images retained without download controls. |
| Spanish, 21 | Linked labels match approved destination titles: Enfermera Vocacional con Licencia; Enfermera Registrada. |
| Spanish, 22–23 | Both campaign provider buttons on each page point to the Spanish finder. |
| Employer Site, 9 and 14 | Earn and Learn naming in Awards navigation, award copy and document requirement label. |
| Employer, 10 | Facility-Based capitalization normalized in Awards copy. |
| Employer, 11 and 16 | Two old webinar references replaced with Contact CNAP Administrator links to `/train-and-gain/#contact_form`. |
| Employer, 12 | Removed entire named training-provider block and matching Employer Resources carousel item on every page using it. Kept old anchor ID; remaining menu link points to the existing finder. |
| Employer, 15 | Uppercase award headings retained and checked as part of Awards regression coverage. |
| Employer, 17 | Removed empty list creating extra shaded box above Apply Now; replaced webinar reference. |
| Employer, 18 | CUSP Implementation title compacted on desktop; retained corrected W9 closing parenthesis and Train and Gain Apply Now destination. |
| Employer, 19–20 | Supervisor capitalization retained; corrected duplicate opening parenthesis around Clinical Rotation example. |
| Employer, 25 | Removed entire CNAP: Who, What, Where and Why video-and-copy block; preserved old anchor ID. |

## Previously completed behavior preserved

English rows 5–6, 8–16, 18–27; Spanish rows 5–7, 9–10, 12–14, 16, 18–19: retain the previously approved fixes. Employer rows 5–8, 13, 21–24, 26–29, 31: retain existing signup destinations, three/four benefit layout, Matt video, full-screen video behavior, shared carousel controls, Contact Us menu/page and retired application redirect. Row 28's older direct-email menu suggestion is superseded by the owner's approved Contact Us page decision. Employer row 30 is blank.

## Pending items

- English row 17 / Spanish row 17: Social Services Designee Certification Program replacement URL remains pending from the client; no URL invented.
- Spanish row 8: arrow removal on hold by owner decision.
- Employer row 32: other three video removals on hold pending internal confirmation. Only rows 12 and 25's named blocks are removed.
- Employer row 33: live Mailchimp/final form connection and submission verification remain pending. No live test submissions made.

## Verification

- `npm run lint`: passed.
- `npm run build`: passed.
- `npm run format:check`: passed.
- `npm run content:verify`: 53/53 pages passed.
- `npm run audit:validate`: snapshot consistency checks passed; existing inventory warnings do not establish launch readiness.
- `node scripts/apply-qa-feedback.mjs`: repeated run reports no further page changes.
- Full browser/unit/content regression run: 185/188 initially passed. The run exposed stale FAQ structured data, an obsolete video expectation after the approved block removal, and a new assertion selector issue. Corrections and final focused results recorded below.

Final affected-page browser run: **52/52 passed** (QA feedback, Employers, SEO). Other categories passed in the initial full regression run.

Review screenshots: [desktop play control](qa-feedback-round-02/play-1440.png), [mobile play control](qa-feedback-round-02/play-390.png), [Awards details](qa-feedback-round-02/awards-details.png), [career cards](qa-feedback-round-02/career-cards.png).

Preview: https://yourcnastory-git-codex-qa-feedback-92cf97-wallysabrias-projects.vercel.app/

Review PR: https://github.com/wallysabria/yourcnastory/pull/35

Production remains unchanged; this branch is for review.
