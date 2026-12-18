# Tracker 6 — client feedback

Reviewed both worksheets in QCHF-Website_Migration_Feedback Tracker-6.xlsx: 14 substantive notes. Implemented the 12 approved notes below.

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

## Pending owner input

- Employer Site row 11: final 2026 award dollars, facility count and reporting cutoff/replacement paragraph. Entire note remains unchanged.
- Career Seekers (English) row 11: path-specific finder defaults require a confirmed self-funded list or a decision to show all providers with contact guidance. Existing filters/defaults remain unchanged.

## Scope and verification

- Spanish page records, facility dataset and independent train-and-gain-alt-1 snapshot unchanged. Production URLs and uploads preserved.
- Reusable exact edits are recorded in content/reviews/tracker-06.json and applied by the existing migration policy. Repeat application reports no changes.
- Lint, build, formatting and type checks passed. Content verification passed 53/53 pages.
- Focused browser suite passed 3/3: approved copy/removals, desktop and 390px mobile layout, image proportions/no upscaling, notice placement, unchanged finder default and Spanish notice behavior.
- Evidence: docs/evidence/qa-feedback-round-06/{timeline,finder-notice}-{1440,390}.png. Desktop and mobile screenshots reviewed.
- Both chatbot knowledge bundles rebuild from the updated site content; no paid model calls or live form submissions performed.
- Preview: pending branch deployment. Main/public review site is unchanged until merge approval.
