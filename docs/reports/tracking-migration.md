# Tracking migration — 2026-12-01

## Outcome

Prepared the Next.js tracking contract and saved its matching configuration in [SiteGround Migration — Unpublished, workspace 17](https://tagmanager.google.com/#/container/accounts/6360176489/containers/255106295/workspaces/17). Live version 15 remains unchanged. Nothing was submitted or published; no production tracking or live forms were tested.

The workspace has **34 pending changes: 11 modified, 23 added, zero deleted**. It contains 12 tags, five custom triggers and 17 user variables. The imported JSON was accepted by GTM, and the saved GA4 event fields / landing trigger filters were inspected in the UI. New IDs were remapped by GTM on import. The committed JSON is the import specification, not a post-save container export.

## What changed

- Advertising tags explicitly require all three advertising consent signals. GA4 / Clarity explicitly require analytics consent.
- Ready events allow analytics or advertising to start when that category is granted later, independent of the other category.
- Advertising page events work on client-side route changes, deduplicate unchanged routes, and support consent regrant. Approved Employer pages now have analytics coverage and Train and Gain retains its original retargeting activity.
- Landing rules retain the legacy root alternatives and include five actual Spanish paths. Exact Ads conversion IDs/labels and Floodlight group/activity/UNIQUE settings are preserved from owner export v15.
- The two advertising Custom HTML tags use native Google templates, retaining their names and mappings.
- GA4 has automatic page views disabled and receives the seven existing allowlisted events. The event payload overrides page location/referrer and clears optional values between events.
- Clarity loads only after analytics consent; the existing site ConsentV2 command queues first.
- Every migration trigger requires the production hostname and `site_platform=nextjs`. No live migration tag uses an All Pages/Initialization trigger.
- SiteGround can use DEPLOYMENT_ENV=production. VERCEL_ENV takes precedence, so preview deployments cannot override that protection. Existing launch / configuration verification / live approval gates remain in force.

## Verification

- Lint passed.
- Production build passed, including TypeScript.
- Full existing suite plus two new consent/navigation cases: **172 passed**.
- Additional GTM configuration regression case: **1 passed**. Checks every trigger's production / platform guards, every tag's consent / references, all four exact conversion mappings, and Spanish landing inclusion.
- Focused consent suite: **14 passed**, including GPC/DNT, separate categories, withdrawal, navigation/regrant, Employer mapping, URL/form-value exclusion in site event payloads, no live SDKs in mocks, and consent UI accessibility.
- GTM import validation passed. Saved workspace and representative configuration inspected without Preview / Submit / Publish.

These are configuration and mock checks. They do not establish real vendor delivery or vendor-owned automatic collection behavior.

## Pending

1. Supply the exact MNTN pixel / advertiser identifier and firing rules. None was included in the 15 supplied exports; the two other CNAP containers inspected read-only did not provide it. No MNTN mapping was invented or removed from scope.
2. On SiteGround, inspect linked Google destinations including GT-NB3VX8H; validate cross-category network behavior, advertising attribution, GA4 DebugView, and Clarity recording/masking. Review enhanced measurement to avoid duplicate automatic events. Check query strings in each vendor's own automatic collection, not only the sanitized site-event payload.
3. Review and approve publication only after those checks. Keep current Vercel builds in mock/off mode.

No merge, site publication, GTM publication, WordPress edit or DNS change was performed. This tracking branch is separate from QA PR #33.

## References

- [GA4 event tags](https://support.google.com/tagmanager/answer/13034206)
- [Google consent](https://developers.google.com/tag-platform/security/concepts/consent-mode)
- [Clarity setup](https://learn.microsoft.com/en-us/clarity/setup-and-installation/clarity-setup)
- [Clarity ConsentV2](https://learn.microsoft.com/en-us/clarity/setup-and-installation/clarity-consent-api-v2)


## MNTN update — 2026-12-02

Owner supplied MNTN account 37458, pixel version 4.0.0, for all site pages and approved proceeding with the draft plus site merge/publication. The draft now has **36 changes: 11 modified, 25 added, zero deleted**, with 13 tags, six custom triggers and the same 17 user variables. MNTN trigger 38 and tag 39 were saved directly in workspace 17 after the browser file uploader repeatedly stalled. Both were reopened and inspected: event ycna_ad_page_view, exact production hostname, nextjs platform, all three advertising consent checks, once per event. No GTM publication or live vendor call was performed.

The adapter preserves dx.mountain.com/spx, dxver=4.0.0, shaid=37458 and a numeric cache buster. It uses the approved page URL without query/fragment and referrer origin in plh/tdr instead of the supplied snippet's raw top/parent URLs. The example `additional="term=value"` is omitted: it is placeholder text, appended without a separator in the supplied snippet, and does not identify a real campaign mapping. MNTN must confirm delivery/attribution and its returned script's own data collection at SiteGround. Offline execution tests create no network request; browser mocks cover both site sections, client navigation, separate consent and withdrawal.

The separately supplied SNF audience text file is the already-preserved Floodlight DC-14019833/rt6kc0/retar0+unique activity. It does not establish an MNTN mapping or a new page scope; Train and Gain remains its existing scope.

Validation after this update: lint and production build passed. Full run passed 173 cases with two configuration-test encoding failures; those labels/import references were corrected and all five privacy/configuration tests then passed. Remote CI will rerun the complete 175-case suite before merge. Vercel remains mock/off; GTM publication and live verification remain pending for SiteGround.
