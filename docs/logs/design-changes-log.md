# Design changes log

Default is to match the live site. Any deliberate visual or layout change is logged here as
**proposed** and ships only once marked **approved** (`CLAUDE.md` §4.6).

Status values: `proposed` / `approved` / `rejected`.

| ID | Page | Change | Benefit | Status |
|----|------|--------|---------|--------|
| D-001 | All pages | Remove the viewport setting that blocks pinch-zoom | Accessibility (WCAG 1.4.4 Resize text) | approved |
| D-002 | All pages with the Mailchimp form | Fix the Mailchimp form overflowing its section | Layout / clarity on mobile | approved |

## Phase 1 — P1-AUDIT-NO-DESIGN-CHANGES

No design/layout changes proposed or implemented. Reference screenshots and existing-site issues recorded only. D-001/D-002 remain the only pre-approved fixes.

## Phase 2
D-001 implemented through the default zoomable viewport. D-002 deferred until the native form is built. Global layout follows source measurements; no additional deliberate design change approved or introduced. Employers destinations disabled as required. Screenshot evidence is a review reference, not final parity certification.

## Phase 3
No production template or design change. /api/content-review/ is an explicitly labeled, inert diagnostic rendering for content verification only; it does not replace any page layout. All public route bodies remain Phase 2 shells pending Phase 4. D-002 remains deferred until form implementation.

## Phase 4 approvals
D-003 — approved by owner with Phase 4 plan (2026-11-07): add pause/play controls for autoplay media where missing, styled to match existing controls, to support accessible motion control. D-001 pinch zoom and D-002 signup overflow remain approved. No other deliberate visual deviation is authorized.

## D-004 — Accessible source contrast and inline links — declined (2026-11-08)

Full Phase 4 axe checks identified white text on cyan (#0BC4D9) at 2.11:1 (needs 4.5:1), plus inline links distinguished only by color. Proposal: retain cyan backgrounds and use existing dark brand text #2C3338 (about 6.0:1) only on the affected cyan CTAs; underline inline heading links and the SMS terms link. No copy, sizing, layout, or destination changes. Applies to EN/ES Career Seekers, Career Advancement, CNA Program and Earn and Learn variants where present. Preview images: ignored _source/phase-04/contrast-before.png and contrast-proposed.png. Requires explicit approval under CLAUDE.md §4.6; not applied to shipping styles.

Owner decision: keep source styling and flag accessibility failures. No D-004 styling applied. Zero-axe acceptance remains unmet for these inherited issues; no WCAG AA conformance claim.

## D-005 — Phase 5 consent interface — proposed (2026-11-08)

Native consent banner/preferences with equally prominent Accept/Decline controls, necessary/analytics categories, visible keyboard focus and a persistent footer Privacy choices link. Benefit: clear optional analytics control, browser privacy-signal handling and accessible preference management. Use existing blue/dark typography on a white panel, same-size/same-fill action buttons. Exact proposed EN/ES wording and counsel review status are in docs/recommendations/phase-05-consent-copy.md. Not implemented or published; pending plan/copy approval. Existing source body copy and D-004 decision are unchanged.

D-005 revision (2026-11-08), still proposed: retain advertising as directed; preferences now separate necessary, analytics and advertising. Equal-weight Accept all optional tools / Decline all optional tools, with granular settings. Revised copy is in docs/recommendations/phase-05-consent-copy.md. No UI published.

## D-005 approval — 2026-11-08

Owner explicitly approved the revised Phase 5/tag plan in chat, including the three-category bilingual consent interface. D-005 is approved and implemented on the Phase 5 branch. Existing policy body and D-004 source styling remain unchanged. Counsel review is required before release.

## D-006 — approved 2026-11-08

Owner explicitly approved click-to-load inline YouTube/Vidyard players on both Community Resources pages. Preserve original self-hosted thumbnails, 16:9 placement and existing localized Play labels. Provider iframe is created only after activation; keyboard focus moves to it. No analytics grant is required to watch requested media. Prototype and proposal: docs/recommendations/phase-05-external-media.md. External providers may collect data after playback is requested; no no-tracking-after-Play claim.

Phase 5 final checks preserve D-004 and approved D-005/D-006. Mobile contents now starts collapsed before hydration, matching its existing final mobile state and removing CLS; this is a native rendering correction, not a new design. Eight original/compressed-font screenshot checks show zero changed pixels. Whole-site pixel parity is not claimed.

## Phase 7 planning — 2026-11-08

No design change implemented or approved. Planned semantic heading corrections must preserve source styling; any new visible breadcrumb/interface design requires a separate concrete proposal. Proposed source-style search query support reuses the existing search interface and awaits Phase 7 plan approval.

## Phase 7 semantic and search verification — 2026-11-08

No deliberate visual redesign. Actual HTML heading tags now match the existing logical/ARIA hierarchy. Derived CSS preserves original type specificity and source styles; 96 controlled desktop/mobile views have identical heading geometry/typography and zero changed screenshot pixels. Original source CSS retained. Source-style ?s= links open the existing search dialog; Escape now closes a populated search field dialog and restores focus. No new UI styling or breadcrumb row. D-004 remains declined; the full 192-state axe scan retains only its contrast/link failures.


Phase 7 final owner decision — 2026-11-08: the three retired-language direct redirects in phase-07-retired-counterparts.json are approved and implemented (including slash and percent-encoding case variants). Destinations use declared English counterparts. No page copy or styling changes. Phase 6 and Employers remain deferred.


## Preliminary Phase 10 QA — 2026-11-08

Detailed limited QA plan approved in chat. Career Seekers/shared EN/ES only; Employers remains English-only and on hold, and Phase 6 remains deferred. A renderer defect converted fragment-only career links into homepage links. Restoring the original fragment semantics is an implementation defect fix with no copy/design/route change. EN/ES nursing jump regression tests pass. Ten source-evidenced legacy redirects are proposed separately, inactive pending owner approval. Source-missing cnap-flyer and cusp anchors and one broken Spanish legacy link remain reported; no invented replacements. D-004 remains declined. No new Spanish UI text or visual design change.


Preliminary QA cross-browser fix: explicitly focus the clicked Privacy choices/Manage preferences opener before dispatching the existing open event. WebKit pointer activation otherwise does not focus buttons, so returning focus could target the page body. No consent wording, categories, storage or styling changed. Final representative matrix: 108 Edge/Firefox/WebKit checks passed; Chromium suite: 62 passed. Native Safari/iOS and physical devices remain unverified.


Owner approved all ten source-evidenced legacy redirects on 2026-11-08. Implemented 20 direct 301 rules including slash variants, preserving queries and existing destination paths. Total active rules: 280. Earlier pending status is superseded. The source-broken Spanish start-career link and three source-missing anchor destinations remain unresolved.


Preliminary QA handoff: 62 final regression tests pass, including 280 HTTP redirects; 48 content/source matches; 108 extended browser representative checks; 192-state baseline axe retains only D-004. All 54 mobile lab runs completed: 6/18 LCP, 11/18 score≥90, 18/18 CLS and TBT. Protected preview checks passed 48 pages/552 assets and both fixes, with temporary credentials revoked. One source-broken Spanish path, three source-missing anchor targets, source visual differences, performance/security and remaining integration/native-device/counsel gates remain explicit. No merge/publication or full-site launch sign-off.

## Add-on 01 — approved 2026-11-08

- D-007 **approved**: favicon and app icons carried over from the live site, using App Router metadata conventions and the existing brand theme token.
- D-008 **approved**: mega menu stays open reliably on hover, with hover intent, a continuous hover bridge, keyboard/focus and touch handling. Appearance and mobile navigation remain unchanged; Employer destinations stay gated.
- Social preview images, sample renders and their design-log entry are deferred by the owner's subsequent instruction. No og:image/twitter:image exception is implemented in this add-on. Titles, descriptions and current social image metadata remain unchanged.

The owner explicitly approved the reduced plan in chat. This add-on uses its own branch/PR and does not advance the phase roadmap.

## D-009 — Career-path card formatting — approved

Owner requested circular picture windows and formatting matching the “Where will your new career take you?” Career Seekers carousel. Apply the carousel's 200px circular portraits, centered 20px/600/26px titles, 17px/400/28.9px descriptions and 15px image / 10px description spacing to the EN/ES careerpath-index grid. Preserve original copy, images, destinations, responsive grid and other pages. Screenshot red circles are annotations, not red borders. This is a scoped owner-approved visual correction, not a new phase.

## D-010 — Mega-menu dash markers and source spacing — approved

Owner requested matching the reference dropdown's dash/bullet markers as closely as possible. Mark the eight career-role children, five Career Seekers resource children and seven inactive Employer resource children in each language as visual subitems; leave each leading overview link and the program links unmarked. Use decorative CSS dashes and 22.5px indentation (14px source icon, 3.5px inline space and 5px text padding), source 14px/600/28.9px link typography, zero row margins, 16px/900 headings with 10px following space, and 60px vertical panel padding. Dash dimensions reproduce the source SVG rectangle at its 14px rendered size. No punctuation is inserted into frozen labels. Existing hover intent, keyboard/touch behavior, mobile navigation, destinations and Employer gating remain unchanged.


## Career SVG styling artifact — approved 2026-11-10

Owner approved removing only the leaked `.cls-63ce7424ea57ea6c8380058e-1{fill:none;stroke:currentColor;stroke-miterlimit:10;}` fragment (both currentColor and grey stroke variants) from eight EN and eight ES career-detail pages. No editorial correction, URL/link destination, metadata, image or layout change. Exact scoped policy: content/migration/svg-text-cleanup.json. Update extraction/parity normalization and hashes together to prevent reintroduction. No other Spanish changes authorized.


## D-011 — Career-detail carousel arrows — approved 2026-11-10

Owner requested matching the source left/right carousel arrows. Scoped to EN/ES careerpath-entry pages: reuse the already self-hosted Font Awesome 5 Free 900 chevrons f053/f054 at 24px, brand blue #0159d3, original 40px control boxes and responsive positions; restore source translateY(-50%) for previous and translate(-100%, -50%) for next. Source desktop previous offset -62px/mobile 0 and next left 100% remain in existing route CSS. Keep button labels, keyboard/touch/scroll behavior, focus indication, all copy/destinations and other carousels unchanged. Screenshot red boxes are annotations. No new font, dependency or source-site change.

Keyboard-only focus outline restored on these buttons because inherited theme rules suppressed it. Scoped icon pseudo-elements explicitly reset the theme hover-background positioning/opacity so both chevrons remain visible.


## D-012 — Shared carousel arrow circles — approved 2026-11-10

Owner expanded D-011 to other pages/sections including Career Seekers and Quick Links, and selected pale-blue circles. Apply the shared blue 24px chevrons, source translations and visible keyboard focus to all native carousel previous/next controls in both languages; retain each source carousel’s 40px box and responsive offsets. Use #eaf3ff fill, #d6e6fa thin border, slightly stronger #dcecff fill/#bfd8f5 border on hover. No shadow, size animation or new motion. Circle treatment applies to directional carousel controls; inline link arrows, menu disclosures and back-to-top remain in their existing contexts. No copy, URLs, slide order or behavior changes. Employers content remains gated.


## FAQ answer visibility — approved bug fix 2026-11-10

Owner reported the Career Seekers FAQ answers do not reveal. Preserve the existing accordion design and native toggle behavior; make the open-state display override win over Elementor’s default display:none. Closed panels remain hidden. No wording, URL, metadata, layout redesign or Employer FAQ work. Add EN/ES desktop/mobile checks for actual answer visibility, keyboard/click expansion and collapse.


## D-013 — Modern Career Seekers FAQ cards — approved 2026-11-10

Owner approved separate white question cards on a soft gray background, rounded corners/subtle borders/generous spacing, dark semibold questions and right-aligned blue plus/minus in pale-blue circles matching the carousel controls. Answers appear below questions with comfortable line spacing. Preserve hero, Quick Links, original EN/ES copy/links/order/IDs and toggle behavior. Scope to faq-accordion template in both languages; Employers FAQ remains gated. Keyboard focus is visible, color transitions honor reduced motion, no height animation. Implementation extends the unmerged FAQ PR #14.


## D-014/D-015 — FAQ gaps and responsive signup sizing — approved 2026-11-10

Owner requested removing exterior white gaps around the light-blue FAQ section and compacting signup form fields/descriptions/disclaimer across every placement, with no overlap into adjacent sections at responsive sizes. Reset FAQ exterior margins; preserve inner card padding. Remove inherited form wrapper margins (-200px top/-280px bottom), keep sections in normal flow sized to their form, use 14px labels, 16px input text, existing 11px helper/disclaimer text with tighter 1.45 line-height, and consistent field spacing. Do not edit disclosure wording/consent, fields, validation, destinations or submission integrations. All 18 EN/ES placements are in scope; no live form submissions.


## D-016 — Source-style video lightboxes — approved 2026-11-10

Owner requested video buttons open a player in a popup/shadowbox matching the reference. Audit: 22 existing source video-button actions on 20 EN/ES pages already target YouTube embed URLs, but theme margins position the dialog at (0,0) and can put the close control off-screen. Center the shared player, fit its 16:9 size within the viewport (including short landscape screens), darken the background and place a visible 44px close control at the top-right. Retain native modal focus handling; Escape/button/backdrop close, restore trigger focus and remove the iframe to stop playback. Keep source button appearance, video IDs/URLs, copy and destinations; defer third-party loading until activation. Previously approved inline Community Resources YouTube/Vidyard players stay inline. Employers remains gated.


## D-017 — External page links open in new tabs — approved 2026-11-10

Owner requested a site-wide external-link check and target="_blank" behavior. Apply a shared external HTTP/HTTPS page-link policy in source content, shared navigation, footer and announcement links; include noopener/noreferrer while preserving other rel tokens. Treat production/www/review site aliases as internal. Do not change text, destinations, internal target behavior, mailto/tel links, lightbox buttons or inactive Employer links. Baseline: 275 external instances/34 unique URLs across 48 pages, 101 missing new-tab targets.


## D-018 — Career Seekers chatbot launcher — approved 2026-11-10

Owner approved a greeting pill alongside the icon on one line, with a keyboard-accessible session dismissal. Mobile launcher stays in document flow in the isolated prototype so it does not overlay page content. Shared bilingual implementation; public integration remains disabled pending live-model acceptance.
## D-019 — Employer external embeds — approved 2026-11-16

Owner explicitly approved click-to-load existing Microsoft Forms and Vimeo embeds for /cnap-employer-signup/ and /employer-resources/. Keep the original source URLs; show an English provider-loading notice and native activation button. No passive iframe requests, live form submissions, copy rewrites or provider substitutions. UI text lives in content/ui/external-frame.json. Approved Employer FAQ reuse remains D-013.

## D-020 — CUSP page refresh — approved 2026-11-16

Owner approved a focused /cusp-upskilling/ refresh: white rounded Overview/Goal/Program Details content with desktop navigation and mobile accordions; expandable upskilling-level cards; pale benefit cards in a responsive grid; larger timeline in a white card; tighter section spacing. Preserve hero, source copy, links, images, anchors and metadata. Scope styles to this page; retain other Employer pages and held-route gates. No chatbot/database or live integration work.

## D-021 — Restore CUSP implementation video — approved 2026-11-16

Owner requested restoring the YouTube video visible on the current reference page's Successful CUSP Implementation block, using click-to-load and the existing shadowbox player. Source widget 731d597 declares https://www.youtube.com/watch?v=aTyd4jfB0OY. Preserve copy/URLs and the D-020 refresh; use a self-hosted original thumbnail, no provider requests before activation, existing modal sizing/Escape/focus restoration and iframe removal on close. Desktop two-column block; mobile stack. Correct the watch?v= URL parser; retain existing Community Resources inline player behavior.

## D-022 — Financial Awards navigation and cards — approved 2026-11-16

Owner approved /cnap-awards/ refresh: labeled Jump to an award navigation using the five original labels, pale pills with section-aware selected state, sticky desktop navigation below header, compact wrapping mobile layout, unobscured anchor targets, and white award cards with clearer documentation/application spacing. Preserve all wording, amounts, source destinations and original anchors, including E&Laward. Scope to this page; group all three CUSP awards under the existing CUSP navigation entry. No held pages, other Employer page styling, chatbot/database or live integrations.

## D-023 — Train and Gain inquiry form placeholder — approved

Owner requested a placeholder because this element will change. Retain the current fields as disabled reference content, add a clear “Form preview only — submissions are not available yet.” notice, and provide no form submission route. The current WordPress inquiry integration is not migrated and no test data is sent. This is separate from the existing Microsoft Forms application and Mailchimp signup.

## D-024 — English-only Employer header — approved

Owner explicitly requested that every Employer page omit the English/Español selector. Do not render the desktop language menu or mobile language branch on routes classified as Employers, including future Employer pages. Career Seekers and shared-page language controls remain unchanged. No copy, URLs or translations changed.

## D-025 — Spanish navigation to English Employer content — approved

Owner explicitly requested retaining “Empleadores” as the Spanish top-level label, linking it to /employers/, and displaying the English Employer mega-menu labels/destinations. Apply the same English child navigation on mobile. Use the English desktop Employer menu as the shared source for mobile links too, correcting the legacy mobile Employer FAQ destination to /faqs/ and including all canonical menu links. English fragments carry lang=en while the Spanish top-level label remains Spanish. Raw Spanish source copy remains unchanged; this is an explicit navigation-only override.

## D-026 — Addressable privacy choices — approved 2026-11-19

Owner approved legacy privacy-preference links opening the existing Privacy choices dialog on the corresponding EN/ES policy page. Add a stable privacy-choices fragment to the existing footer control and open the unchanged dialog on policy-page deep links. Preserve language, focus restoration, saved consent, GPC/DNT and default-denied behavior; no consent is granted by navigation. No policy text, visual styling or new Spanish string changes.

## Training finder — approved 2026-11-20

Owner approved a ZIP-radius/city/county/name finder on `/cna-training-providers/` and `/es/programa-cna-2/`. Add a pale-blue search panel, responsive facility cards, Call/Get directions actions and incremental results within the Earn and Learn section. Benefit: nearby partners are discoverable without opening the spreadsheet. Existing training-path copy, original list link, CDPH resources, URLs and metadata stay intact. No embedded map in this first version. Owner separately approved three Census-verified county corrections and labeled ZIP-area distances for five non-unique address matches.

Training finder placement update — approved 2026-11-20: place the finder after the complete Path Option II / Self-Funded resources block in both languages, so visitors see both training paths before using the finder. Owner requested merge/publication with this adjustment.

## Standalone training finder — approved 2026-11-20

Owner requested moving the finder from the training-providers page to its own "Find a Training Facility" page, replacing all site links to the supplied Google partner spreadsheet, and adding Earn and Learn filtering/card badges. Implement English `/find-a-training-facility/` and Spanish `/es/encuentra-un-centro-de-capacitacion/`, with the existing site header/footer and a solid header on these white-background pages. Existing training-provider pages retain all Path I/II content, but no embedded finder. Retain their `#training-finder` anchor at the updated partner-link section so previous deep links still lead to the finder destination. Benefit: a directly accessible directory that can expand to additional facilities/program types.

Standalone finder blue header — approved 2026-11-20: owner requested the same blue patterned title banner as the other pages. Reuse the training-providers gradient (#00347D → #0159D3) and existing layered-waves SVG, with white title/logo/navigation over the banner, in EN/ES. Keep the finder form and results below the banner; restore the standard solid header on scroll.

## Expanded training categories — approved 2026-11-20

Owner requested all supplied CDPH online, community-based and facility-based programs in the finder. Add a Training type selector and corresponding card badges in both languages. Online provider cards show their source clinical cities/counties, website/contact links and expandable notes, without inventing physical campus coordinates. Keep confirmed Earn and Learn labels separate from training type. Preserve the approved blue header and existing responsive cards.

## CNA Program finder CTAs — approved 2026-11-20

Owner requested one pill per training path on /certified-nurse-assistant-program/: both read “Find a Training Facility Near You” and lead to /find-a-training-facility/. Replace Path 2’s three separate provider-type buttons with the single existing styled pill. Benefit: one clear route to the directory with all training types.

## Finder type and menu update — approved 2026-11-20

Owner requested Earn and Learn as a Training type dropdown choice in EN/ES, replacing the separate Earn and Learn-only checkbox. Selecting it includes only the 71 confirmed partners, with normal geography/keyword filters still applied. Add Find a Training Facility beneath Career Seekers / CNA Resources on desktop and in mobile Resources, using each language’s existing finder title and route. No facility classifications or program claims change.

## Shared carousel motion controls — approved 2026-12-01

Owner requested automatic continuous looping and left/right arrows on all carousels, hover pause, and removal of individual pause buttons. Owner then approved one footer text control beside privacy links: Pause automatic slides / Resume automatic slides. Implement persistent session-wide pause, independent hover/focus pauses and device reduced-motion handling. Keep arrows visible (disabled if all slides fit); no automatic movement when there is nothing to reveal. Loop by rotating real slides after each movement rather than scrolling backwards through the collection, without cloned content/duplicate IDs. This approval addresses tracker carousel notes only; other workbook questions remain open.

## QCHF logo refresh — approved 2026-11-23

Owner supplied 2026QCHF_New_Logo_White.png and requested replacing the QCHF logo wherever used. The shared footer is the only active logo placement and covers EN/ES plus English Employers. Use a lossless transparent WebP at 720×196, displayed at 240px wide with responsive containment and correct aspect ratio. Existing logo alternative text and foundation destination remain. Keep archived source assets/uploads intact. Benefit: current branding with sharper, legible footer sizing and smaller transfer size.


## D-034 — QA feedback workbook round 1 (approved, 2026-12-01)

Owner approved implementation of the remaining internal QA tracker, with clarification decisions in decisions-needed.md. Benefit: clearer navigation, consistent video activation, fewer empty information cells, and more accurate resources. Apply balanced Employer benefits (three then four at desktop), visibly linked career headings, consistent round play controls, all videos click-to-load in full-screen lightboxes, updated CUSP timeline, Spanish toolkit cover, and a simple English Contact Us page. Preserve mobile responsiveness and the published carousel behavior. Source-style contrast/color-only-link exceptions under D-004 remain reported, not silently recolored.


## QA tracker round 2 — approved 2026-12-04

QA tracker round 2: approved play-control proportions, natural career-card wrapping, removal of misleading hover decoration from nonlinked Spanish headings, and removal of the two explicitly named Employer Resources blocks and their directory carousel entry. Other Employer videos and Spanish carousel arrows remain on hold.


### Chatbot launcher refresh - approved 2026-12-09

Owner requested a more dynamic blue-circle icon and the greeting "Have Questions? Chat with us!", with comparable Spanish wording. Replace the placeholder dotted circle with a self-contained chat-bubble/sparkle SVG. Gentle hover/focus movement respects reduced-motion preferences. Keep the greeting and dismiss control beside the icon and wrap longer wording on narrow screens.


Chat-window titles updated to owner-supplied "Your CNAP Assistant" / "Tu Asistente CNAP" as part of the approved launcher refresh.


## 2026-12-14 - Nearby training listings in chat

**Status: approved (owner requested in chat).** Show up to three nearby mapped public listings for a voluntarily supplied ZIP, approximate straight-line distances, published contact details, confirmed Earn and Learn labels, and the localized finder link. Reuse repo finder data; no external lookup. ZIP is transient server input and remains redacted in stored history and model input.


## 2026-12-15 - Feedback tracker 3 timeline proportions

Status: approved (owner requested proceeding). EN row 32 / ES row 20: correct timeline image dimensions and prevent stretching/upscaling at desktop and mobile sizes. Existing artwork retained. English source is 960 by 540; no sharper replacement is fabricated.


## 2026-12-15 - Employer chatbot (approved plan)

Owner approved the Employer chatbot plan: reuse the existing launcher/dialog on English Employer pages, with Employer suggested questions and advisor/contact links. Mock prototype prepared; activation remains gated pending prompt/test approval and real-model results.


## 2026-12-15 — Train and Gain award calculator — approved
Owner approved in chat: English-only three-step training path → quantities/add-ons → itemized potential estimate on Train and Gain, including facilities not training yet. Covers completed/planned training, Earn and Learn and selected NATP/DSD/CUSP/clinical awards. No prior-award question; display one-time restrictions. Benefit: make award amounts and conditions easier to understand. Existing page copy, URLs, anchors, forms and video behavior preserved. Advisor Line and booking remain pending. Rates and conditions sourced from /cnap-awards/; amounts are illustrative estimates subject to CNAP confirmation, not eligibility decisions.


### 2026-12-15 — alt-1 review version — approved
Owner requested saving the calculator version as alt-1 while leaving /train-and-gain/ unchanged. /train-and-gain-alt-1/ has an independent content snapshot and the calculator. Original navigation continues to /train-and-gain/. Alternative remains English-only, noindex and outside sitemap/search manifests; existing advisor/chatbot handoff context uses the approved original page. No redirect or replacement of the original.


### 2026-12-15 — alt-1 slide 15 hero — approved
Owner requested the alt-1 blue header follow slide 15: money-led headline, proof and testimonial left; first calculator question in a white widget card right, stacked on mobile. Full three-step flow stays in the card. Uses approved deck proof ($2M+/70 facilities, H1 2026; approximately three weeks after verification) and Pines quote. No 15-second video asset was supplied; show existing local facility image and quote rather than inventing a clip or duration. No Advisor Line or booking additions. Original Train and Gain remains unchanged.


### 2026-12-15 — alt-1 site styling consistency — approved
Owner clarified: use original Train and Gain background and shared site logo/navigation; PDF guides content and calculator layout only. Restored original 90-degree token-based gradient and 40% overlay-blended local wave asset, centered on desktop/bottom-left on mobile. Shared header component unchanged.


### 2026-12-15 — restore lower alt-1 calculator — approved
Owner explicitly requested duplicating the calculator: retain the header widget and restore the full block after the Earn and Learn introductory content. Separate instance IDs keep fields, eligibility descriptions and radio groups associated correctly. Both calculators work independently. Original Train and Gain remains unchanged.


## 2026-12-16 — CUSP course summary — approved
Owner-approved Tracker 5 addition: two compact, accessible CNA/Supervisor tables in the existing Micro-Certification/Training accordion, using current CUSP colors and spacing. Benefit: make time/cost comparison easy to scan. New duration FAQ uses existing accordion presentation. No broader layout or navigation changes.


## Tracker 6 — timeline and finder notice — approved
Owner approved English row 7 wider timeline container without stretching/upscaling its original graphic, and row 8 moving the existing finder contact/availability notice above filters in a prominent blue callout. Responsive layout retained. Spanish copy and finder presentation unchanged.

- **Approved — Tracker 6 client follow-up, Career Seekers Site (English) D11–F11:** Earn and Learn path CTA selects/applies that finder filter on entry. Self-funded path retains all facilities per client approval; no inference that non-partner facilities offer self-funded training. Generic finder entry and clear-filter behavior remain all facilities. No Spanish copy changes.
