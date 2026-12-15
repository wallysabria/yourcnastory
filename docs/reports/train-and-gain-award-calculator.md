# Train and Gain — guided award calculator

Owner-approved scope, 2026-12-15: English only; /train-and-gain/ initially; three steps (training path, quantities/add-ons, itemized estimate); existing advisor anchor only. No booking, Advisor Line, live application, personal information, or persistence. No new dependencies.

## Behavior

Four training paths include facilities not training yet. All paths can estimate completed and planned training. Earn and Learn is $2,000 per trained/certified employee CNA, subject to CDPH-program, fee and wage requirements. Optional NATP approval, second DSD, CUSP implementation, CUSP credentials, CUSP supervisor courses and clinical hosting awards follow the published Awards page. Supervisor courses cap at four; CUSP counts certifications rather than employees. Inputs are nonnegative whole numbers, without an invented program cohort cap. Total arithmetic rejects unsafe integers.

NATP approval is described as a maximum $2,000 for 2023-or-later approval/renewal; the source does not explicitly say one-time, so the interface does not invent that condition. DSD and CUSP implementation disclose their one-time restrictions. No prior-award question, as requested; existing awards and combinations remain subject to CNAP confirmation. Future-program results explain that required training, certification and program conditions must be met. An estimate is not a guarantee, application or eligibility determination.

UI text and rates: content/ui/award-calculator.json. Calculation: lib/award-calculator.ts. Original source page JSON, URLs, anchors, forms and metadata unchanged. Component added after the existing introductory text through the source renderer; CSS module scoped above legacy resets. No external calls or new tracking. Chatbot knowledge remains the existing approved source JSON; calculator estimates are not chatbot knowledge or model decisions.

## Verification

- npm run lint — passed.
- npm run build — passed, static pages generated.
- npm run format:check — passed.
- npm run content:verify — 53/53 passed.
- npx playwright test tests/award-calculator.spec.ts --project=chromium --workers=1 — 4/4 passed. Independent arithmetic example: 20 CNAs + all add-ons (3 certifications, 4 supervisor courses, 10 clinical students) = $51,050. Invalid negative/fractional/unsafe values rejected; inactive timing fields excluded; no per-facility Earn and Learn ceiling. Browser checks cover back/edit/reset, selected path persistence, future-program wording, invalid supervisor quantity, totals and existing contact anchor.
- Axe: zero violations in quantity and result states at 1440, 390 and 320px (scoped calculator checks, not a whole-site conformance certification).
- Desktop/mobile screenshots visually inspected after correcting inherited spacing. Evidence: docs/evidence/award-calculator/.

## Pending

Owner review of prototype. Advisor Line, calendar/booking integration, other page refresh elements and deployment to the shared public review site remain separate work.


## Owner correction: alt-1, 2026-12-15

The prototype now lives at /train-and-gain-alt-1/, backed by an independent snapshot under content/experiments/. Original /train-and-gain/ has no calculator and retains its original page JSON, layout and menu destinations. Shared layout styles are reused without editing the original data. Review-version routing is separate from public route/sitemap/search/chatbot knowledge manifests. Alt-1 has permanent noindex metadata and X-Robots-Tag (including after launch), canonical to the original, English-only Employer header and original Employer chatbot context. No booking/phone additions. Future alt-1 content edits should modify its independent content snapshot, not the original page.

Alt-1 verification: production build passed (71 generated pages); lint and formatting passed; calculator browser/arithmetic/isolation suite 6/6 passed. Separate-route checks cover original calculator absence, alt calculator presence, English-only menu, canonical/noindex metadata and headers, sitemap exclusion, independent snapshot equality at creation and Employer gating. git diff origin/main for original Train and Gain JSON and layout/metrics/style-bundle data returned no changes.


## Slide 15 header, 2026-12-15

Owner requested applying slide 15 to alt-1. Blue brand header now has the money-led headline, supporting explanation, $2M+/70 facilities H1 2026 proof, approximate verified-document award timing, and Pines testimonial with existing local facility image. The first calculator question is in a white card alongside the copy on desktop and beneath it on mobile. All steps remain in that same card; no duplicate calculator. Help opens the existing chat launcher when available and otherwise uses the advisor anchor. New reusable copy: content/ui/train-and-gain-alt-1-hero.json. The saved alt-1 snapshot marks its hero for custom rendering; original page data stays unchanged.

No supplied 15-second testimonial clip exists, so no invented clip, duration, autoplay or provider request was added. Booking and Advisor Line remain pending. Broader page refresh elements are unchanged.

Verification: lint, production build and format check passed; 53/53 original source-content checks passed; seven calculator/hero/isolation browser and arithmetic tests passed. Hero/card axe scans had zero violations in tested states at 1440, 390 and 320px. Desktop/mobile hero screenshots visually reviewed after correcting inherited quote styles and background contrast. Original Train and Gain page/layout/metrics diff against main remains empty.


## Original background and shared header, 2026-12-15

Per owner clarification, PDF reference applies to content/calculator layout only. Replaced alt-1 custom gradient treatment with the exact original Train and Gain 90-degree gradient using existing design tokens, plus the same local wave overlay (40% opacity, overlay blend, cover/no-repeat, centered on desktop and bottom-left on mobile). Retains shared SiteHeader unchanged.

Verification: lint, build, format check passed. Existing seven calculator/hero/isolation checks passed; new desktop and mobile comparisons pass for gradient, overlay asset/position/size/opacity/blend, header classes/heights/fonts, all logo assets/dimensions and navigation labels/URLs. CSS zero positions normalized for equivalent 0px/0% serialization. Hero screenshots visually inspected. Original source page and global header remain unchanged.


## Restored lower calculator, 2026-12-15

Owner explicitly requested duplicating the calculator on alt-1. Restored the full block after the Earn and Learn introductory content (source section 6a3ab44); retained compact header widget. Lower anchor: #award-calculator-details; header anchor: #award-calculator. Unique instance-prefixed heading/field/description IDs and radio-group names avoid cross-labeling. Each instance retains independent state and uses the same calculation logic.

Verification: lint, production build and format check passed. Eleven browser/arithmetic/layout/isolation tests passed, including separate $4,000 and $6,000 estimates in the two instances, no duplicate calculator IDs, correctly associated labels, lower-block placement, scoped axe scans with no violations and no horizontal overflow on desktop/mobile. New lower-block screenshots visually inspected. Original page/layout/metrics diff against main remains empty.
