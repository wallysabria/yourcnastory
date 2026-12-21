# Content changes log

Every change to ported copy (English or Spanish) is recorded here. The only change permitted
without separate approval is removing job-board references (`CLAUDE.md` §4.4). Removed links
are **not** replaced.

| ID | Page URL | Language | Change type | Original text / link | After | Reason | Approved by | Phase/date |
|----|----------|----------|-------------|----------------------|-------|--------|-------------|------------|

## Phase 1 — P1-AUDIT-NO-CHANGES

No production copy or links changed. Job-board references are inventoried in docs/audit/jobboard-references.csv; removal is deferred to the approved content phase. Reports and URL inventories are audit artifacts, not ported page content.

## Phase 2
Global header/footer and required route headings copied from audited public source; page bodies not ported. No copy rewritten and no job-board removal occurred in this phase. Source/provenance: docs/reports/phase-02-global-provenance.json.

## Phase 3 — job-board removals

Only these source substrings or link-and-label elements were removed; nothing was substituted. Other privacy-policy wording is retained. Full character-exact removal records: docs/reports/phase-03-jobboard-removals.json.

| Page | Kind | Original removed text/link | Result |
|---|---|---|---|
| /privacy-policy/ | text-substring | the QCHF/CAHF Job Bank and/or | Removed; no replacement |
| /privacy-policy/ | text-substring | the job bank or | Removed; no replacement |
| /privacy-policy/ | text-substring | the job bank and/or | Removed; no replacement |
| /privacy-policy/ | text-substring | The information submitted by users to QCHF via the QCHF/CAHF Job Bank will be accessible by QCHF member entities for the purposes of employee recruitment, and may be disseminated to or accessed by QCHF/CAHF member entities without the consent of the individual submitting their information to the QCHF/CAHF Job Bank. | Removed; no replacement |
| /career-advancement/ | link-and-label | Learn About the Earn and Learn Program — https://jobboard.yourcnastory.org/?_ | Removed; no replacement |
| /es/politica-de-privacidad/ | text-substring | la bolsa de trabajo de QCHF/CAHF y/o | Removed; no replacement |
| /es/politica-de-privacidad/ | text-substring | la bolsa de trabajo o en | Removed; no replacement |
| /es/politica-de-privacidad/ | text-substring | la bolsa de trabajo y/o | Removed; no replacement |
| /es/politica-de-privacidad/ | text-substring | La información enviada por los usuarios a QCHF a través de la Bolsa de Trabajo de QCHF/CAHF será accesible por las entidades miembro de QCHF con el propósito de reclutar empleados, y puede ser difundida o accedida por las entidades miembro de QCHF/CAHF sin el consentimiento del individuo que envía su información a la Bolsa de Trabajo de QCHF/CAHF. | Removed; no replacement |
| /es/avance-profesional/ | link-and-label | Aprende sobre el programa Earn and Learn — https://jobboard.yourcnastory.org/?_ | Removed; no replacement |

## Phase 4 rendering (2026-11-08)

No page-body rewrites. Frozen Phase 3 JSON remains unchanged. Native form retains original field IDs/labels and SMS disclosure; language preference is English / Español only. Source integration stylesheet ID is infrastructure; removed language radio IDs mce-MMERGE32/33 intentionally retire with those controls. All section anchors remain. New interface strings live in content/ui/ and Spanish strings are enumerated in spanish-review-log.md. Decorative source SVG artwork is static, self-hosted; no legacy runtime scripts.

Phase 4 final visual QA found generic legacy chat IDs/classes that the original source filter did not recognize: floating-chatbot, floating-chatbot-button, pre-chat-message, chat-notification-badge and their EN/ES ID variants. The native renderer and search now exclude these retired interface roots under content/migration/legacy-ui-policy.json; each affected root is recorded in phase-04-legacy-ui-removals.json. Frozen content/pages records stay unchanged. No reader page body or SMS disclosure is rewritten; no chatbot replacement is built in Phase 4.

## Phase 5 read-only input work — 2026-11-08

Confirmed IDs recorded in ignored inputs; six public EN/ES/GPC tag-observation scenarios completed without live lead/application submissions or account configuration changes. No product copy, privacy policy, tracking or consent implementation changed. The proposed tag plan and consent UI copy are review documents only; advertising omissions have not been applied to the source site.

Phase 5 planning revision (2026-11-08): supersede the advertising-omission proposal; retain Ads/Floodlight/MNTN and selected existing GTM-TLC2T6FQ. Mocks and deferred live verification are owner-selected. Only planning documents/copy proposals changed; no source or deployed tracking settings changed.

## Phase 5 — 2026-11-08

New reusable consent interface copy is in content/ui/privacy.json, approved under the revised plan/D-005 and subject to counsel review before release. Source article/page JSON, URLs, policy bodies and original media are unchanged. Manrope is delivered as WOFF2 generated from the existing variable TTF; original font/license retained. Adjacent source CSS resources are bundled in their original order; selectors and declarations are unchanged. Lighthouse 13.6.0 is an audit-only dependency; ignored isolated wawoff2 2.0.1 is a build-only font compression helper (MIT), with no runtime dependency.

D-006 approved: added two original YouTube provider thumbnails, with source URL/hash provenance in content/integrations/external-video-posters.json. Reused the already imported original Vidyard poster and existing Play video / Reproducir video strings. No new media artwork or source copy.

Phase 5 final verification: all 48 body-copy/anchor checks pass. Fixed the mobile policy contents panel first-paint collapse so it matches the already approved final mobile state without a hydration shift. No final appearance, copy or interaction change.

## Phase 7 planning — 2026-11-08

Read-only analysis of owner-supplied Search Console XLSX exports; originals unchanged and private inputs ignored. Sanitized coverage summary and proposed SEO/AEO plan saved. No page body/metadata/URL/alt text or workbook contents changed. Content recommendations will remain proposals.

## Phase 7 implementation — 2026-11-08

Approved plan implemented: source title/description/robots/OG wording retained; restored archived OG type/locale/site/image fields and supported article timestamps. Added source-backed JSON-LD, per-language sitemaps, sitemap index and llms.txt. Source-specific noindex remains on 32 pages; only 16 eligible pages are in sitemaps. New llms directory prose is approved Phase 7 auxiliary text, not a rewrite of page copy. Restored 18 exact upload paths (13 social images, two Career Seekers toolkits, three Search Console Career Seekers images); original derivatives remain. All 48 rendered body-copy/anchor checks pass. Approved Spanish FAQ alias redirect recorded separately; ambiguous legacy/Employer dispositions remain open. English content recommendations are draft-only.


Phase 7 final owner decision — 2026-11-08: the three retired-language direct redirects in phase-07-retired-counterparts.json are approved and implemented (including slash and percent-encoding case variants). Destinations use declared English counterparts. No page copy or styling changes. Phase 6 and Employers remain deferred.


## Preliminary Phase 10 QA — 2026-11-08

Detailed limited QA plan approved in chat. Career Seekers/shared EN/ES only; Employers remains English-only and on hold, and Phase 6 remains deferred. A renderer defect converted fragment-only career links into homepage links. Restoring the original fragment semantics is an implementation defect fix with no copy/design/route change. EN/ES nursing jump regression tests pass. Ten source-evidenced legacy redirects are proposed separately, inactive pending owner approval. Source-missing cnap-flyer and cusp anchors and one broken Spanish legacy link remain reported; no invented replacements. D-004 remains declined. No new Spanish UI text or visual design change.


Preliminary QA cross-browser fix: explicitly focus the clicked Privacy choices/Manage preferences opener before dispatching the existing open event. WebKit pointer activation otherwise does not focus buttons, so returning focus could target the page body. No consent wording, categories, storage or styling changed. Final representative matrix: 108 Edge/Firefox/WebKit checks passed; Chromium suite: 62 passed. Native Safari/iOS and physical devices remain unverified.


Owner approved all ten source-evidenced legacy redirects on 2026-11-08. Implemented 20 direct 301 rules including slash variants, preserving queries and existing destination paths. Total active rules: 280. Earlier pending status is superseded. The source-broken Spanish start-career link and three source-missing anchor destinations remain unresolved.


Preliminary QA handoff: 62 final regression tests pass, including 280 HTTP redirects; 48 content/source matches; 108 extended browser representative checks; 192-state baseline axe retains only D-004. All 54 mobile lab runs completed: 6/18 LCP, 11/18 score≥90, 18/18 CLS and TBT. Protected preview checks passed 48 pages/552 assets and both fixes, with temporary credentials revoked. One source-broken Spanish path, three source-missing anchor targets, source visual differences, performance/security and remaining integration/native-device/counsel gates remain explicit. No merge/publication or full-site launch sign-off.


## Add-on 01 — approved reduced scope

Owner approved favicon/app icons and mega-menu usability only, on addon-01-favicon-menu-og. Social preview images/samples/log entry are deferred; existing OG/Twitter image metadata, titles and descriptions remain unchanged. Original 270px favicon upload is preserved byte-for-byte; no vector source exists. Hover timing is centralized (100ms open/350ms close), with a measured invisible bridge, keyboard/focus and touch handling. Mobile markup/source wording and inactive Employer destinations stay unchanged. No new Spanish UI string, new dependency, tracking activation or phase advancement. Separate review PR/report; no merge/publication without owner instruction.


D-009: owner-requested career-path index presentation fix. Shared EN/ES grid now uses CSS-only circular 200px portraits, centered carousel typography and matching spacing. Original image bytes, copy, links, anchors and grid structure remain unchanged. No new Spanish string or metadata change.


D-010: restored the source screenshot/live shared-menu dash markers, indentation and measured typography/spacing using optional visual-subitem flags and empty CSS decoration. All original EN/ES global data deep-matches main after removing only those flags; no label, URL, mobile hierarchy or footer copy changed. Employer destinations remain inactive. Hover/touch/keyboard implementation unchanged.


## Career SVG styling artifact — approved 2026-11-10

Owner approved removing only the leaked `.cls-63ce7424ea57ea6c8380058e-1{fill:none;stroke:currentColor;stroke-miterlimit:10;}` fragment (both currentColor and grey stroke variants) from eight EN and eight ES career-detail pages. No editorial correction, URL/link destination, metadata, image or layout change. Exact scoped policy: content/migration/svg-text-cleanup.json. Update extraction/parity normalization and hashes together to prevent reintroduction. No other Spanish changes authorized.

## Phase 8 English-only partial migration — 2026-11-16

Six approved English Employer pages extracted verbatim from captured current public pages; job-board removal report contains zero entries. Source iframe fallback contains an invisible TinyMCE bookmark fragment; original content-tree bytes retained, non-visible iframe fallback excluded symmetrically from visible-copy parity. Source iframe URL is preserved. No held-page content or Spanish Employer copy migrated.

## D-020 implementation — 2026-11-16

CUSP refresh changes rendered presentation only; original page JSON/text, images, links, anchors and metadata retained. Seven source levels now appear as native expandable cards; five source advantages are rendered as one grid without the original decorative empty columns. Both source paragraphs and source navigation labels remain verbatim.

## D-021 — CUSP video restoration

Restore the exact source YouTube ID aTyd4jfB0OY from the preserved widget settings. No source-content, metadata, anchor, wording or link-destination edits. Thumbnail and player behavior are restored in the renderer; source records remain unchanged.

## D-022 — Awards refresh

Presentation-only update to /cnap-awards/: preserve frozen source JSON, metadata, award wording and amounts, all destinations and legacy anchor IDs. Split source heading/definition markup into semantic headings and body copy without editorial changes. New approved navigation label is stored in content/ui/awards.json.

## Phase 8 remaining English pages

Owner approved current public-site content for /employers/, /train-and-gain/ and /advocate/ while edits remain pending. Captured source copy, punctuation, metadata and anchors retained; zero job-board removals in the fresh captures. An older indexed search copy contained an obsolete promotion, but the actual captures do not; no removal is claimed. D-023 records the owner-requested non-submitting inquiry-form placeholder. Source videos reuse click-to-load/lightbox behavior with self-hosted thumbnails. Current source definitions and page-specific award amounts are preserved without editorial reconciliation.

## Search Console URL cleanup — 2026-11-19

No source page copy, metadata, documents or policy wording changed. Owner-approved aliases preserve legacy entry points; retired job-board URLs remain unavailable. Privacy links reuse the existing consent UI without recreating the obsolete WordPress plugin.

## Regional Earn and Learn consolidation — approved 2026-11-19

Owner requested retirement of regional landing pages and permanent redirects to `/earn-and-learn/`. Removed five English and five Spanish regional pages (LA, Central Valley, Bay Area, NorCal, San Diego) from active routing, content loader and search inventory. General English and Spanish Earn and Learn pages remain. Slashed/slashless regional URLs and retired vi/zh aliases redirect directly to the English general page; existing redirect targets were flattened. Original uploads and historical audit evidence remain untouched.

## Training finder dataset — owner approved 2026-11-20

Add the 71 public Earn and Learn partners from the supplied workbook. Correct counties for Idylwood Care Center (Alameda → Santa Clara), The Pines at Placerville and Western Slope Health Center (Placer → El Dorado), per owner approval and Census address matches. Preserve original county values in the dataset and correction registry. Five unmatched/tied addresses retain their original public address and use a labeled ZIP-area distance fallback. Existing page copy and external program lists remain unchanged.

Delta Oaks Post Acute: source phone `(209) 47-4817` was incomplete. Owner confirmed `209-477-4817`; corrected the public Call destination and preserved the original in `sourcePhone` and the approved correction registry. Official source: https://deltaoakspostacute.com/ .

## Standalone training finder and program classification — approved 2026-11-20

Owner requested replacing site links to Google spreadsheet `1izJ-UEb6VyigMTIaXrdvRtY7XgcT0qQd` with the new bilingual finder pages. Nine active pages affected: EN community resources, CNA program, training providers, Earn and Learn, Employer resources; ES community resources, CNA program, training providers and Earn and Learn. Match by spreadsheet ID regardless of query/fragment. Keep existing reader-visible link labels/copy and unrelated external documents unchanged; these become same-tab internal links. Historical audit evidence and paused chatbot artifacts remain untouched.

Owner explicitly confirmed all 71 facilities in the original workbook offer Earn and Learn. Each is classified `earnAndLearn: true`. Future records must explicitly be true, false or unknown/null; only true receives the badge and matches the Earn and Learn-only filter. This confirmation does not imply current openings or training schedules.

## CDPH training directory expansion — approved 2026-11-20

Imported every row from the three supplied CDPH lists: 563 community, 87 facility and 67 online (717 total). Conservative campus consolidation produces 684 directory entries: 617 physical sites and 67 online provider listings, including all 71 existing confirmed Earn and Learn partners. Preserve source rows, aliases and notes in content/training/cdph-listings.json; do not infer Earn and Learn participation for new listings. Owner explicitly requested including Reconsideration exactly as listed; record the decision in content/training/source-decisions.json. Seven physical entries without usable ZIP-area coordinates remain searchable without distance claims. Preserve Health Star Academy's incomplete source phone in the audit, omit an invalid Call action and provide its listed website.

## Direct training finder CTAs — approved 2026-11-20

On /certified-nurse-assistant-program/, rename Path 1’s training CTA and consolidate the three Path 2 pills into one: “Find a Training Facility Near You,” linking to /find-a-training-facility/. Point generic Find a Training Provider / Near You buttons on Career Seekers, Career Advancement and Earn and Learn, plus the nearby-facility FAQ answer, directly to the matching-language finder. Spanish link labels remain unchanged. Exact rules: content/migration/training-finder-ctas.json. Keep training-path overview/navigation links and explicitly named official CDPH source lists. No metadata or page URL changes.

## Finder menu entry — approved 2026-11-20

Added Find a Training Facility / Encuentra un centro de capacitación in the Career Seekers resources menus in both desktop and mobile navigation, linking to the existing locale-specific finder pages. Reused existing approved interface wording; no Spanish page copy changes.


## QA tracker round 1 — owner-approved corrections, 2026-12-01

Scope: workbook QCHF-Website_Migration_Feedback Tracker.xlsx and owner clarifications. Exact transformations live in scripts/qa-feedback-policy.mjs and are shared by extraction/parity verification. Correct the specified punctuation, requre/require and plural CNA's error, Spanish Earn and Learn heading/name, awards capitalization/parentheses, DSD link and Spanish nursing FAQ destinations. Remove empty career information cells and Spanish certification links while retaining their text; remove the redundant English toolkit button. Use the existing Spanish toolkit file/cover and updated source CUSP timeline. Application CTAs now lead to Train and Gain; /cnap-employer-signup/ and its slashless variant return direct 301s. Contact Us lists only the two owner-approved emails. Remove Spanish Employer header/homepage entry points, preserve footer links to English Employer pages, and remove the broken flyer menu item. Four campaign pages are migrated verbatim from captured rendered copy except the approved noindex policy and shared approved corrections. All original uploads and documents remain preserved.


## QA tracker round 2 — approved 2026-12-04

QA tracker round 2: approved official Earn and Learn naming in FAQ/Awards; campaign training typo and finder destinations; Awards Contact CNAP Administrator links to /train-and-gain/#contact_form; EN/ES timeline download controls removed while images/uploads remain. Remove only directory-natps and webinar-facility-natps blocks; preserve their anchor IDs.

The remaining Employer menu CNA Training Providers link now leads to the existing finder, rather than the removed directory block. FAQ structured data is synchronized with the approved visible FAQ wording. Remove the empty Awards list box and duplicate example parenthesis identified in Employer rows 17/20.


## 2026-12-15 - Feedback tracker 3 (owner approved)

- EN/ES row 17: removed the discontinued Social Services Designee Certification Program hyperlink, retaining exact link wording as plain text.
- Employer row 32: removed Development and Approval of a Facility Based NATP Application, Contracting with a Community Based NATP, and Become a Clinical Rotation Hosting Site, including their videos, descriptions, presentation buttons and PDF links. Owner explicitly confirmed supporting content includes PDF links. Original uploads remain untouched; old anchors remain. Removed matching menu/carousel entries so they do not lead to empty sections.


## 2026-12-15 — Tracker 4, EN/ES row 16 — approved
Removed remaining Certifications-list links to CAHF session SSDONLINE3 on /careerpaths/careers-in-social-services/ and /es/carreras/carreras-en-servicios-sociales/. Kept the exact link wording as plain text. Earlier cleanup removed the descriptive body-copy URL but missed this event-URL variant. Shared extraction/parity policy now handles both variants, preventing reintroduction. Owner approved proceeding after the all-worksheet review. No page URL, anchor, form, or other content changed.


## 2026-12-16 — Tracker 5, Employer rows 34–35 — approved
Owner approved CNA/supervisor course time-and-cost summary in the CUSP Micro-Certification/Training introduction, and a final course-duration question in the Employer FAQ CUSP section. Owner explicitly corrected Level IV supervisor cost from workbook $35 to $359. CNA II: 3h/$99; III: 16h/$149; IV: 8h/$159. Supervisor II: 1h/$99; III: 1h/$99; IV: 8h/$359. FAQ answers use the same durations. Existing detail copy and cost FAQ retained.


## Tracker 6 — twelve clear notes — approved
Owner approved Career Seekers Site (English) rows 7–10 and Employer Site rows 7–10, 12–15. Use exact client copy for CUSP advancement, FAQ duration removal, MDS label, administrator pronoun, dietitian sentence, CNAP apostrophe, Employer CUSP description/award wording and Behavioral Health Specialty spelling. Remove only quoted Train and Gain documentation paragraph and the two unexplained Program Details asterisks. Link English FAQ CNA levels to existing /cusp-upskilling/. No Spanish copy changes. Employer row 11 (including final 2026 totals) and English row 11 (path default filters) remain pending. Independent alt-1 snapshot is outside this original-page note scope.

- **Approved — Tracker 6 client follow-up, Employer Site D11–F11:** corrected statewide capitalization and replaced outdated award figures with the client-confirmed cumulative total: “As of December 2, 2026, 119 unique facilities have received $3,914,045 in awards since the program started.” Existing funds-availability sentence retained.

- **Approved — owner display refinement:** Employers award total displays **$3.9M+** instead of $3,914,045. December 2, 2026 cutoff and 119 unique facilities remain unchanged; exact client-provided total retained in the audit above.
