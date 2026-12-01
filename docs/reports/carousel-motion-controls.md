# Shared carousel motion controls

Owner approved 2026-12-01 following feedback tracker question 4 and the footer-control mockup. This task changes carousel behavior only; other tracker questions remain open.

## Behavior

All 44 carousels across the 49 built pages use automatic one-slide advancement, cycling without a backwards jump through the collection. Existing source intervals are retained with a 4-second minimum and 6-second default. Only visible carousels advance; hidden tabs do not advance. Real slides are reordered after each move, without duplicated links, cloned content or duplicate IDs. Keyboard arrows and touch scrolling remain available.

Every carousel retains previous/next arrows. If all items already fit, arrows remain visible and disabled, with no unnecessary automatic movement. Individual carousel pause/play buttons are removed. Background-video controls are separate and unchanged.

The footer provides Pause automatic slides / Resume automatic slides, controlling every carousel. The choice persists in sessionStorage under ycna_carousel_paused across reloads/navigation within the same browser session. Without storage, the control still works for the current page session. This stores only a boolean motion preference, no visitor content or identifiers. Include this preference in the pending privacy/storage disclosure review.

Hover and keyboard-focus pauses are independent. Device reduced-motion preferences disable automatic slides and the footer reports that state. Manual arrows remain available without smooth scrolling. EN/ES interface strings are recorded in the Spanish review log.

## Verification

- Lint, production build and formatting passed.
- 46 tests passed in the initial interaction/layout/motion run. The remaining timed full-cycle test reached its original 30-second limit; its budget was increased to 60 seconds to cover the deliberate real hover/focus waits and full collection cycle. All three motion tests then passed, including that cycle (28.6 seconds). All 47 distinct checks have passing results.
- New coverage verifies EN/ES footer pause/resume, reload persistence, device-preference changes, automatic advancement, hover pause, keyboard-focus pause, full forward wrap, reverse movement, viewport reset and no duplicate slide IDs.
- HTTP/DOM sweep: 49 pages, 44 carousels; one shared footer control per page, both arrows per carousel and zero individual carousel motion buttons.
- Desktop/mobile/touch-context manual checks on English, Spanish and Employer pages at 1440/390/320px passed, with no document overflow. Footer captures reviewed under ignored _source/carousel-motion/.

Separate review branch: codex/carousel-motion-controls. No live publication, source WordPress, account or tracking change. The pending QCHF logo PR remains separate.

## Publication preparation

Owner approved merge/publication. Integrated the separately approved QCHF logo update from main. Full CI exposed seven consent-test selector collisions because the carousel control reused the privacy button class. The carousel now has its own class with shared visual selectors; privacy controls and tests remain distinct. The complete suite is rerun before publication.
