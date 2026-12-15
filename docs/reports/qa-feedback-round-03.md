# Feedback tracker 3 - 2026-12-15

Source: owner-provided QCHF-Website_Migration_Feedback Tracker-3.xlsx. All three worksheets reviewed: Career Seekers Site (English), 28 entries; Career Seekers Site (Spanish), 19; Employer Site, 28. Total 75 substantive entries (blank checkbox rows excluded). Compared all text notes with Tracker-2, including screenshots embedded in Employer row 32. Checkboxes are team status, not proof of deployed implementation.

## Changes

| Worksheet / row | Result |
|---|---|
| English 17 / Spanish 17 | Removed only the discontinued Social Services Designee Certification Program hyperlink; exact wording retained as plain text. Replaces prior request to find a replacement URL. |
| English 32 / Spanish 20 | Fixed timeline intrinsic dimensions, responsive sizing and legacy flex stretching. Correct language artwork remains visible at mobile and desktop sizes. Existing English source is 960 x 540; no fabricated higher-resolution replacement. |
| Employer 32 | Removed three full webinar sections: Development and Approval of a Facility Based NATP Application; Contracting with a Community Based NATP; Become a Clinical Rotation Hosting Site. Owner confirmed supporting content includes PDF links: removed descriptions, presentation buttons and document links with the sections. |
| Employer 32 dependencies | Removed corresponding menu entries and shared carousel cards across Employer pages. Retained original upload files and old deep-link anchors; no page URL changed. |

## Earlier tracker items rechecked

The affected-page browser suite checks prior campaign finder links, play buttons, Awards navigation/capitalization/parentheses, Employer 3+4 benefit layout, Matt testimonial/lightboxes, Contact Us emails and application redirect, English-only Employer navigation, the Train and Gain non-submitting placeholder, Spanish link presentation and shared carousel motion. Existing natural Support Services text wrapping is retained; exact words per line depend on viewport width.

Preserve the owner-approved Contact Us menu decision instead of the older direct-email menu suggestion. Preserve full-screen lightbox video behavior. Do not reintroduce removed webinars or supporting PDF links through carousel cards.

## Pending

- Spanish row 8: carousel-arrow removal remains on hold by owner decision.
- Employer row 33: live Mailchimp/final form connection and authorized submission verification remain pending. No live form submissions made.
- A sharper English timeline would require a larger original or vector source. Current sizing prevents distortion/upscaling; it cannot add source detail.

## Verification

- npm run lint: passed.
- npm run build: passed.
- npm run format:check: passed.
- npm run content:verify: 53/53 pages passed.
- apply-qa-feedback repeated run: no further content changes.
- Initial affected-page browser run: 55/58 passed; identified the timeline flex constraint and an obsolete test expecting a removed webinar. These were corrected. Final focused checks passed for timeline proportions in EN/ES at 390 and 1440, removed webinar players, discontinued links and supporting-content removal. The earlier 55 passing checks were unchanged by the targeted fixes.

Separate branch codex/qa-feedback-round-03. Not merged or published. Original workbook and original upload files untouched. Unrelated local reports/checklist/chatbot edits excluded from this PR.
