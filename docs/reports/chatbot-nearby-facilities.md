# Chatbot nearby training facilities - 2026-12-14

Owner requested facility suggestions directly in chat, alongside the finder link.

## Implementation

- Server-side lookup uses the same repo facility dataset, ZIP-area coordinates and distance calculation as the finder. No external lookup or new service.
- A voluntarily supplied ZIP (including ZIP+4) returns up to three closest mapped street-address listings within 50 miles, with approximate straight-line distance, public phone/address and confirmed Earn and Learn labels. Explicit Earn and Learn searches filter to confirmed participants.
- Each result links to the existing finder in the chat language. Unknown/ambiguous ZIPs and no nearby matches get a useful localized finder response. Online-only providers, PO boxes and records with source-status notes are not presented as nearby campuses; the full finder remains available.
- Crisis handling takes precedence. Normal request/session/rate controls remain. No paid model call for ZIP lookup. Raw ZIP remains request-local; storage and model history use existing redaction. No ZIP is embedded in the finder link.
- New Spanish interface strings logged; existing page copy unchanged.

## Verification

- npm run lint: passed.
- npm run build: passed.
- npm run format:check: passed.
- Focused Playwright unit suite: 32 passed (chatbot, storage, Anthropic safeguards and finder).
- Full local mock chat interaction: EN and ES each returned three facility listings and the correct localized finder link; stored mock logs contained no supplied ZIP. Zero paid model requests.
- Mobile screenshots and checks: docs/evidence/phase-06/nearby-facilities/.

Not yet published. This branch does not enable vendor secrets on a new Vercel preview; the authenticated local mock was used for UI evidence. Distances are estimates, not routes or a guarantee of current program availability. Existing city/county model behavior remains unchanged; ZIP is not retained for later follow-ups.
