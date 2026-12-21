# Tracker 6 — client feedback

Reviewed both worksheets in QCHF-Website_Migration_Feedback Tracker-6.xlsx: 14 substantive notes. Implemented the initial 12 approved notes below, followed by both client clarification decisions.

| Worksheet / row | Result |
| --- | --- |
| Career Seekers (English), 7 | Wider desktop CUSP timeline; removed the financial-rewards claim. |
| Career Seekers (English), 8 | Existing directory contact/availability notice moved above the English finder filters with prominent styling. |
| Career Seekers (English), 9 | Revised advancement FAQ; linked CNA levels I-IV to CUSP. |
| Career Seekers (English), 10 | Removed the contradictory 12–14-week sentence; retained the remaining answer. |
| Employer Site, 7 | Corrected MDA Coordinator to MDS Coordinator on Nursing. |
| Employer Site, 8 | Replaced he or she with they on Administration. |
| Employer Site, 9 | Corrected Dietitians and Nutritionists wording and in both spacing. |
| Employer Site, 10 | Corrected CNAP's reputation. |
| Employer Site, 12 | Removed financial-rewards claims and revised facility award eligibility wording. |
| Employer Site, 13 | Removed only the specified supporting-documentation paragraph from original Train and Gain. |
| Employer Site, 14 | Corrected Behavioral Health Specialty. |
| Employer Site, 15 | Removed two unexplained Program Details asterisks. |

## Client follow-up — both decisions resolved

- Employer Site D11–F11: client confirmed cumulative awards as of December 2, 2026: 119 unique facilities and $3,914,045 since inception. Per the owner’s subsequent instruction, the page displays $3.9M+ while retaining the date and facility count. Replaced the outdated figures with that dated total and corrected Statewide to statewide. The separate existing sentence about funds lasting is retained.
- Career Seekers Site (English) D11–F11: Earn and Learn CTA now opens the finder with Earn and Learn selected and applied. Self-funded CTA opens all facilities, as approved. Absence from the Earn and Learn partner list is not treated as evidence of self-funded availability, so no unsupported self-funded designation/filter was introduced. Clear filters still restores all facilities; unknown query values also show all.

## Scope and verification

- Spanish page records, facility dataset and independent train-and-gain-alt-1 snapshot unchanged. Production URLs and uploads preserved.
- Reusable exact edits are recorded in content/reviews/tracker-06.json and applied by the existing migration policy. Repeat application reports no changes.
- Lint, build, formatting and type checks passed. Content verification passed 53/53 pages.
- Focused browser suite passed 4/4: approved copy/removals, desktop and 390px mobile layout, image proportions/no upscaling, notice placement, unchanged generic finder default and Spanish notice behavior; client follow-up totals, filtered Earn and Learn entry, all-facility self-funded entry and unknown query handling.
- Evidence: docs/evidence/qa-feedback-round-06/{timeline,finder-notice}-{1440,390}.png. Desktop and mobile screenshots reviewed.
- Both chatbot knowledge bundles rebuild from the updated site content; no paid model calls or live form submissions performed.
- Review PR: https://github.com/wallysabria/yourcnastory/pull/45. Main/public review site is unchanged until merge approval.
