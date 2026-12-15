# Feedback tracker 4 — remaining certification links

Reviewed all three worksheets of the owner-provided Tracker-4 workbook: Career Seekers Site (English), 27 notes; Career Seekers Site (Spanish), 18; Employer Site, 28. Total 73 substantive notes. Compared written requests with Tracker-3 by content instead of row number because rows shifted. No new written requests; two previous rows removed, completion statuses updated and two new screenshots at G16 on English/Spanish sheets. Original workbook untouched.

Live review identified the two remaining Certifications-list SSDONLINE3 links highlighted by those screenshots. Prior cleanup handled a different body-copy URL for the same discontinued program. Both remaining links now render as plain text, with original wording retained. Content text hashes before/after match exactly on both pages. Only those two content records and their index hashes changed. Extraction/parity policy handles both URL variants. Regression coverage checks absence of both href patterns, preserved visible label and no certification-label links.

Previously unchecked Employer items were rechecked on the public review site: three/four benefit layout, CTA destinations, uppercase award headings, advisor links, empty-list cleanup, two-line CUSP title, W9/example punctuation, Matt poster, no visible pause buttons, removed videos and Contact Us menu/retired application redirect. Final form remains a non-submitting placeholder; integration testing is pending. No live form submission or model request performed.

## Verification

- npm run lint: passed.
- npm run build: passed.
- npm run format:check: passed after normalizing Spanish JSON formatting.
- npm run content:verify: 53/53 passed.
- Targeted discontinued-link browser regression: passed for both languages; checks both retired URL variants, visible plain-text labels and unchanged webinar removal behavior.
- Before/after text-node SHA-256 hashes: identical for both pages.

Separate review branch: codex/qa-feedback-round-04. Final form integration remains pending; not part of this link cleanup.
