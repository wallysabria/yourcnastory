# Spanish review log

## Current interface review status — owner approved 2026-12-01

The owner approved all Spanish interface wording previously presented as-is, including the existing search, forms, consent controls, training finder/navigation and carousel controls through this date. Earlier pending-review labels for those interface strings are superseded by this approval. No wording changes are requested. This does not approve future strings, resolve the separate Spanish page-copy feedback, or replace final privacy/disclosure sign-off.

Spanish copy is frozen (`CLAUDE.md` §4.2). This log records anything that looks off so native
speakers can review it later. **Logging never changes the site.**

Also records the only permitted Spanish changes: job-board removals (cross-referenced to
`content-changes-log.md`) and new Spanish interface strings added by the rebuild.

## Observations

| ID | Page URL | Exact text | What looks off | Logged (phase/date) | Reviewer verdict |
|----|----------|------------|----------------|---------------------|------------------|

## New Spanish interface strings

| ID | Where used | Spanish string | English equivalent | Added (phase/date) | Reviewed |
|----|------------|----------------|--------------------|--------------------|----------|

## Phase 1 observations — copy unchanged

| ID | Page | Exact source text | Observation |
|---|---|---|---|
| SR-001 | /es/aspirantes/ (signup) | Consulta los términos.Consulta los términos.Consulta los términos. | Rendered SMS disclosure repeats the terms label; retain verbatim until native-speaker/owner review. |
| SR-002 | /es/aspirantes/ (signup) | Inglés / English / Tiếng Việt / 简体中文 | First two rendered language labels are inconsistent with the expected English/Español options. No source copy corrected. |
| SR-003 | /es/abogado/ | abogado (URL slug) | Flag translated slug/terminology for native-speaker review; preserve path. |

The frozen Spanish source was only inventoried. No translation edits or new Spanish interface strings were introduced.

## Phase 2
New interface strings (native review pending): Cerrar menú (Close menu); Abrir menú (Open menu); Navegación principal (Main navigation); Idioma (Language); Buscar (Search); Volver arriba (Back to top). Menú and Ir al contenido are source strings. Source image alt text/provenance is preserved in global assets/content. Source header CNAP PROGRAM and PREGUNTAS FREQUENTES are retained verbatim and flagged for native review; no correction made.

## Phase 3
24 Spanish content files preserve the rendered source character stream exactly after the five logged job-board removals (four policy substrings/paragraph and one advancement button). No Spanish text correction, translation or new Spanish interface string was added. Source strings, punctuation, translated testimonials and existing terminology remain frozen. Metadata/source parity evidence is in docs/reports/phase-03-parity.*. Native review remains pending.

## Phase 4 native interface strings (2026-11-08)

New interface text only; source Spanish bodies and SMS disclosure remain unchanged. Canonical form options: English and Español; retired Vietnamese/Chinese controls removed.

| Catalog.key | New Spanish string |
|---|---|
| signup.preview | Formulario de prueba: no se creará ninguna suscripción. |
| signup.pending | Enviando… |
| signup.accepted | Se recibió el envío de prueba. No se creó ninguna suscripción. |
| signup.invalid | Revisa los campos indicados. |
| signup.unavailable | No se pudo procesar la solicitud. Inténtalo de nuevo. |
| signup.limited | Espera antes de volver a intentarlo. |
| signup.name | Escribe tu nombre. |
| signup.zip | Escribe un código postal válido. |
| signup.email | Escribe una dirección de correo electrónico válida. |
| signup.phone | Escribe un número de teléfono válido con el código del país. |
| signup.language | Elige English o Español. |
| signup.countryCode | Código del país |
| signup.required | Este campo es obligatorio. |
| search.open | Buscar |
| search.close | Cerrar búsqueda |
| search.clear | Borrar búsqueda |
| search.placeholder | Buscar... |
| search.loading | Buscando… |
| search.none | No se encontraron resultados. |
| search.results | Resultados de búsqueda |
| search.unavailable | La búsqueda no está disponible. Inténtalo de nuevo. |
| search.count | {count} resultados |
| search.one | 1 resultado |
| widgets.previous | Diapositiva anterior |
| widgets.next | Diapositiva siguiente |
| widgets.pause | Pausar |
| widgets.play | Reproducir |
| widgets.playVideo | Reproducir video |
| widgets.closeVideo | Cerrar video |
| widgets.carousel | Carrusel |
| widgets.video | Video |

The source nursing career entries contain literal `.cls-...{fill:none;stroke:...}` fragments in anchor text. Preserved under frozen-copy rules; native-speaker/content review should decide whether to remove these artifacts later.

Phase 4 additional native TOC interface: `widgets.expandContents` = “Expandir tabla de contenido”; `widgets.collapseContents` = “Contraer tabla de contenido”. Existing privacy section headings are reused verbatim as TOC links; source body copy remains frozen.

## Phase 5 proposed Spanish interface strings — 2026-11-08

Proposed only; counsel/owner review pending. None published. Existing Spanish page bodies and policy remain frozen. The third column below enumerates every proposed Spanish interface string.

| Interface          | English context                                                                                                                                                 | Proposed Spanish string                                                                                                                                                                                    |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Heading            | Your privacy choices                                                                                                                                            | Tus opciones de privacidad                                                                                                                                                                                 |
| Explanation        | We use optional analytics to understand how this website is used. You can accept or decline analytics and change your choice at any time using Privacy choices. | Usamos herramientas de análisis opcionales para entender cómo se utiliza este sitio web. Puedes aceptar o rechazar el análisis y cambiar tu elección en cualquier momento mediante Opciones de privacidad. |
| Accept             | Accept analytics                                                                                                                                                | Aceptar análisis                                                                                                                                                                                           |
| Decline            | Decline analytics                                                                                                                                               | Rechazar análisis                                                                                                                                                                                          |
| Preferences        | Manage preferences                                                                                                                                              | Administrar preferencias                                                                                                                                                                                   |
| Necessary category | Necessary — always on                                                                                                                                           | Necesarias — siempre activas                                                                                                                                                                               |
| Analytics category | Analytics — optional                                                                                                                                            | Análisis — opcional                                                                                                                                                                                        |
| Save               | Save choices                                                                                                                                                    | Guardar opciones                                                                                                                                                                                           |
| Close              | Close                                                                                                                                                           | Cerrar                                                                                                                                                                                                     |
| Footer             | Privacy choices                                                                                                                                                 | Opciones de privacidad                                                                                                                                                                                     |
| GPC state          | Global Privacy Control is enabled in your browser. Analytics remains off.                                                                                       | El Control Global de Privacidad está activado en tu navegador. El análisis permanece desactivado.                                                                                                          |
| DNT state          | Do Not Track is enabled in your browser. Analytics remains off.                                                                                                 | No rastrear está activado en tu navegador. El análisis permanece desactivado.                                                                                                                              |

## Phase 5 revised proposed Spanish consent strings — 2026-11-08

Supersedes the analytics-only proposal above, following owner retention of advertising. Proposal only, not published; existing Spanish bodies remain frozen.

| Interface | English context | Revised proposed Spanish |
|---|---|---|
| Heading              | Your privacy choices                                                                                                                                                                                                                                                 | Tus opciones de privacidad                                                                                                                                                                                                                                                                                                  |
| Explanation          | We use optional analytics to understand how this website is used and optional advertising tools to measure campaigns and support relevant advertising. You can accept or decline optional tools, manage each category, and change your choice using Privacy choices. | Usamos herramientas de análisis opcionales para entender cómo se utiliza este sitio web y herramientas publicitarias opcionales para medir campañas y apoyar publicidad relevante. Puedes aceptar o rechazar las herramientas opcionales, administrar cada categoría y cambiar tu elección mediante Opciones de privacidad. |
| Accept               | Accept all optional tools                                                                                                                                                                                                                                            | Aceptar todas las herramientas opcionales                                                                                                                                                                                                                                                                                   |
| Decline              | Decline all optional tools                                                                                                                                                                                                                                           | Rechazar todas las herramientas opcionales                                                                                                                                                                                                                                                                                  |
| Preferences          | Manage preferences                                                                                                                                                                                                                                                   | Administrar preferencias                                                                                                                                                                                                                                                                                                    |
| Necessary category   | Necessary — always on                                                                                                                                                                                                                                                | Necesarias — siempre activas                                                                                                                                                                                                                                                                                                |
| Analytics category   | Analytics — optional                                                                                                                                                                                                                                                 | Análisis — opcional                                                                                                                                                                                                                                                                                                         |
| Advertising category | Advertising — optional                                                                                                                                                                                                                                               | Publicidad — opcional                                                                                                                                                                                                                                                                                                       |
| Save                 | Save choices                                                                                                                                                                                                                                                         | Guardar opciones                                                                                                                                                                                                                                                                                                            |
| Close                | Close                                                                                                                                                                                                                                                                | Cerrar                                                                                                                                                                                                                                                                                                                      |
| Footer               | Privacy choices                                                                                                                                                                                                                                                      | Opciones de privacidad                                                                                                                                                                                                                                                                                                      |
| GPC state            | Global Privacy Control is enabled in your browser. Analytics and advertising remain off.                                                                                                                                                                             | El Control Global de Privacidad está activado en tu navegador. El análisis y la publicidad permanecen desactivados.                                                                                                                                                                                                         |
| DNT state            | Do Not Track is enabled in your browser. Analytics remains off.                                                                                                                                                                                                      | No rastrear está activado en tu navegador. El análisis permanece desactivado.                                                                                                                                                                                                                                               |

## Phase 5 consent interface — 2026-11-08

New UI copy under approved D-005; counsel/native-language review before release. Existing Spanish source copy remains frozen. Every new catalog string follows:

- `privacy.title`: Tus opciones de privacidad
- `privacy.description`: Usamos herramientas de análisis opcionales para entender cómo se utiliza este sitio web y herramientas publicitarias opcionales para medir campañas y apoyar publicidad relevante. Puedes aceptar o rechazar las herramientas opcionales, administrar cada categoría y cambiar tu elección mediante Opciones de privacidad.
- `privacy.accept`: Aceptar todas las herramientas opcionales
- `privacy.decline`: Rechazar todas las herramientas opcionales
- `privacy.manage`: Administrar preferencias
- `privacy.necessary`: Necesarias — siempre activas
- `privacy.necessaryDescription`: Necesarias para el sitio web y tus opciones de privacidad guardadas.
- `privacy.analytics`: Análisis — opcional
- `privacy.analyticsDescription`: Nos ayuda a entender el uso del sitio web mediante Google Analytics y Microsoft Clarity.
- `privacy.advertising`: Publicidad — opcional
- `privacy.advertisingDescription`: Permite medir campañas y apoyar publicidad relevante mediante Google Ads, Floodlight y MNTN.
- `privacy.save`: Guardar opciones
- `privacy.close`: Cerrar
- `privacy.footer`: Opciones de privacidad
- `privacy.gpc`: El Control Global de Privacidad está activado en tu navegador. El análisis y la publicidad permanecen desactivados.
- `privacy.dnt`: No rastrear está activado en tu navegador. El análisis y la publicidad permanecen desactivados.
- `privacy.storageUnavailable`: Tu navegador no pudo guardar esta elección. Se aplica solo a esta página.
- `privacy.saved`: Se han guardado tus opciones de privacidad.
- `privacy.savedSession`: Tus opciones de privacidad se aplican a esta página.
- `privacy.policy`: Política de privacidad

The proposed Spanish policy additions are recorded in docs/recommendations/privacy-policy-draft.md in full; all are new draft-only text for counsel/native-language review, not published or substituted into frozen policy content.

Phase 5 handoff: both language consent paths, footer reopening, signal overrides and media Play labels were verified. The Spanish counsel draft external-media paragraph now describes approved D-006 click-to-load behavior. All draft Spanish remains in docs/recommendations/privacy-policy-draft.md for counsel/native-language review; original Spanish policy and page JSON are unchanged.

## Phase 7 planning — 2026-11-08

Search Console confirms the Spanish CNA Program page is a preservation priority. No Spanish copy or metadata was rewritten. Proposed SEO content recommendations are English drafts only; Spanish opportunities are flagged for native speakers. No new Spanish UI string has been added.

## Phase 7 implementation — 2026-11-08

Spanish body copy, title/description wording, FAQ questions/answers and alt text remain unchanged. JSON-LD reuses exact normalized existing Q&A and visible heading labels. Restored source OG locale rather than the prior generic fallback. No new Spanish interface translation; the llms directory uses existing labels, including Español. SEO recommendations flag Spanish description/social-image opportunities for native review without drafting replacement Spanish. Approved /es/preguntas-frecuentes-2/ canonical alias redirects directly to the existing Career Seekers FAQ; /faqs/ remains separate/gated.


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


## Phase 6 private chatbot prototype — 2026-11-10

New Spanish UI strings; owner-supplied question labels retained exactly. Editorial review pending; live activation blocked.

- title: Asistente de Your CNA Story
- greeting: Escribe un mensaje…
- open: Abrir chat
- close: Cerrar chat
- dismiss: Ocultar saludo
- send: Enviar
- input: Tu pregunta
- notice: Los chats se registran. No compartas información personal.
- privacy: Política de privacidad
- mock: Prototipo privado simulado; no es una respuesta de IA en vivo. No ingreses información personal.
- unavailable: El asistente no está disponible temporalmente. Comunícate con info@yourcnastory.org.
- unclear: No entendí bien tu mensaje. Prueba una de estas preguntas o escribe a info@yourcnastory.org para obtener ayuda.
- handoff: Puedo ayudarte a explorar la información sobre carreras de este sitio. Para recibir ayuda personal, escribe a info@yourcnastory.org.
- next: Puedes explorar la página relacionada a continuación o elegir otra pregunta.
- questions.0: ¿Cómo puedo convertirme en asistente de enfermería certificado (CNA)?
- questions.1: ¿Cuánto tiempo dura la capacitación para ser asistente de enfermería certificado (CNA)?
- questions.2: ¿Qué habilidades necesito para convertirme en asistente de enfermería certificado (CNA)?
- questions.3: ¿Cuánto cuesta la capacitación para ser auxiliar de enfermería certificado?
- questions.4: ¿Qué es el programa de Earn and Learn?
## Phase 8 — 2026-11-16

No Spanish Employer pages or new Spanish UI strings added. Historical route reservations unchanged; unavailable Spanish Employer counterpart links are omitted from emitted hreflang. Carousel accessible names use existing source text, not new translations.

## D-020 — CUSP refresh

English CUSP page only; no Spanish page or interface string changes. Original source titles provide accordion labels.

## D-022 — Awards refresh

English Employer page only. No Spanish page, translation, or interface changes. The approved new English navigation label is “Jump to an award”.

## Phase 8 remaining English pages

Employers, Train and Gain and Advocate migrated in English only. No Spanish content, translation or interface strings added. Spanish Employer route reservations remain inactive, and no unavailable counterpart is emitted in hreflang.

## D-024 — Employer language controls

English-only Employer routes now omit desktop and mobile language controls. No Spanish strings, translations or content changed; Career Seekers/shared language controls remain unchanged.

## D-025 — owner-approved navigation exception

Keep “Empleadores” as the Spanish menu title; route it to /employers/ and reuse English Employer submenu headings, labels and destinations on desktop/mobile. The Spanish source JSON is retained unchanged; only rendered navigation is overridden. No Spanish page-body, Career Seekers menu, footer or translation edits.

## Search Console privacy/FAQ aliases — 2026-11-19

Owner approved the singular Spanish FAQ alias and Spanish privacy-preference aliases. Reuse the existing Spanish policy page and privacy UI verbatim; no new or changed Spanish strings. Retired Vietnamese/Chinese preferences open English privacy controls.

## Training finder interface — 2026-11-20

New bilingual finder approved by owner. Existing frozen Spanish page copy is unchanged. All new interface strings below are stored in `content/ui/training-finder.json`; approval of implementation is not native-language sign-off.

| Key | Exact Spanish string | Review |
| --- | --- | --- |
| `eyebrow` | EARN AND LEARN | New interface string; native-language review pending |
| `title` | Encuentra capacitación cerca de ti | New interface string; native-language review pending |
| `intro` | Explora los centros asociados al programa Earn and Learn de CNAP. Ingresa tu código postal para encontrar centros cercanos o busca por ciudad, condado o nombre del centro. | New interface string; native-language review pending |
| `zip` | Tu código postal | New interface string; native-language review pending |
| `zipHint` | Opcional. Usa un código postal de 5 dígitos o ZIP+4. | New interface string; native-language review pending |
| `radius` | Distancia | New interface string; native-language review pending |
| `within` | A menos de {miles} millas | New interface string; native-language review pending |
| `query` | Nombre del centro o palabra clave | New interface string; native-language review pending |
| `city` | Ciudad | New interface string; native-language review pending |
| `county` | Condado | New interface string; native-language review pending |
| `allCities` | Todas las ciudades | New interface string; native-language review pending |
| `allCounties` | Todos los condados | New interface string; native-language review pending |
| `search` | Buscar capacitación | New interface string; native-language review pending |
| `searching` | Buscando centros… | New interface string; native-language review pending |
| `clear` | Borrar filtros | New interface string; native-language review pending |
| `results` | Centros de capacitación asociados | New interface string; native-language review pending |
| `count` | Se muestran {shown} de {count} centros | New interface string; native-language review pending |
| `near` | A menos de {radius} millas del código postal {zip} | New interface string; native-language review pending |
| `all` | Explora todos los centros de la lista | New interface string; native-language review pending |
| `distance` | Distancia aprox.: {miles} mi | New interface string; native-language review pending |
| `approximate` | Las distancias son aproximadas y se miden en línea recta desde un punto representativo de tu área postal. No son distancias por carretera. | New interface string; native-language review pending |
| `zipDistance` | La distancia usa el área postal del centro; su ubicación exacta no está verificada. | New interface string; native-language review pending |
| `notice` | Esta no es una lista completa de los programas Earn and Learn de California. Los centros pueden retirarse del programa o cambiar su disponibilidad. Comunícate con cada centro para confirmar las oportunidades de capacitación, los horarios y los requisitos. | New interface string; native-language review pending |
| `privacy` | Tu código postal y tu búsqueda permanecen en este navegador. No necesitas dar permiso de ubicación. | New interface string; native-language review pending |
| `call` | Llamar | New interface string; native-language review pending |
| `callFacility` | Llamar a {name} | New interface string; native-language review pending |
| `directions` | Cómo llegar | New interface string; native-language review pending |
| `directionsFacility` | Cómo llegar a {name} (se abre en una pestaña nueva) | New interface string; native-language review pending |
| `more` | Mostrar más centros | New interface string; native-language review pending |
| `empty` | No hay centros que coincidan con estos filtros. | New interface string; native-language review pending |
| `emptyHelp` | Prueba una distancia mayor, elige otra ciudad o condado, o borra los filtros para explorar todos los centros. | New interface string; native-language review pending |
| `invalidZip` | Ingresa un código postal válido de 5 dígitos o ZIP+4, o deja el campo vacío para explorar la lista. | New interface string; native-language review pending |
| `unknownZip` | No pudimos localizar esa área postal. Algunos códigos postales no tienen un área del Censo. Prueba un código cercano o deja el campo vacío y busca por ciudad o condado. | New interface string; native-language review pending |
| `loadError` | La búsqueda por código postal no está disponible en este momento. Inténtalo de nuevo o deja el campo vacío para buscar por ciudad o condado. | New interface string; native-language review pending |
| `noScript` | Activa JavaScript para filtrar esta lista o usa la lista original de centros de capacitación enlazada arriba. | New interface string; native-language review pending |

## Standalone training finder — 2026-11-20

Owner requested a dedicated page and Earn and Learn filter/badges. New/updated interface wording for `/es/encuentra-un-centro-de-capacitacion/` follows; existing Spanish source-page labels and copy are unchanged (only the explicitly requested link destinations change).

| Key | Exact Spanish text | Status |
| --- | --- | --- |
| `eyebrow` | CAPACITACIÓN DE CNA | Native review pending |
| `title` | Encuentra un centro de capacitación | Native review pending |
| `intro` | Encuentra un centro de capacitación de CNA cerca de ti. Busca por código postal, ciudad, condado o nombre del centro y filtra las opciones de Earn and Learn. | Native review pending |
| `results` | Centros de capacitación | Native review pending |
| `notice` | Este directorio no es una lista completa de los programas de capacitación de CNA de California. La participación y la disponibilidad pueden cambiar. Comunícate con cada centro para confirmar las oportunidades de capacitación, los horarios y los requisitos. | Native review pending |
| `noScript` | Activa JavaScript para filtrar los centros. También puedes usar los enlaces de contacto de los centros que aparecen en esta página. | Native review pending |
| `earnAndLearnOnly` | Solo Earn and Learn | Native review pending |
| `earnAndLearn` | Earn and Learn | Native review pending |

## CDPH finder categories — 2026-11-20

New or revised Spanish interface strings below require native review. Facility names, source addresses, clinical locations and original CDPH notes remain in their source language.

| Key                 | Exact Spanish text                                                                                                                                                                                                        | Status                |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| `near`              | Centros con ubicación cartográfica a menos de {radius} millas del código postal {zip}                                                                                                                                     | Native review pending |
| `trainingType`      | Tipo de capacitación                                                                                                                                                                                                      | Native review pending |
| `allTypes`          | Todos los tipos de capacitación                                                                                                                                                                                           | Native review pending |
| `online`            | Capacitación en línea                                                                                                                                                                                                     | Native review pending |
| `communityBased`    | Capacitación comunitaria                                                                                                                                                                                                  | Native review pending |
| `facilityBased`     | Capacitación en centros                                                                                                                                                                                                   | Native review pending |
| `clinicalLocations` | Lugares de práctica clínica                                                                                                                                                                                               | Native review pending |
| `clinicalCities`    | Ciudades de práctica clínica                                                                                                                                                                                              | Native review pending |
| `clinicalCounties`  | Condados de práctica clínica                                                                                                                                                                                              | Native review pending |
| `onlineDescription` | Teoría en línea con prácticas clínicas presenciales. Comunícate con el proveedor para confirmar el lugar de las prácticas y los requisitos de asistencia.                                                                 | Native review pending |
| `onlineSearchNote`  | También se muestran proveedores en línea y centros sin ubicación cartográfica. No se limitan por el filtro de millas ni se ordenan por distancia. Usa la ciudad o el condado para acotar las áreas de servicio indicadas. | Native review pending |
| `onlineOnlyNote`    | Los proveedores en línea se filtran por las áreas de práctica clínica indicadas, no por distancia. La fuente no proporciona una dirección para cada lugar de práctica.                                                    | Native review pending |
| `unmappedLocation`  | No hay una distancia disponible para esta dirección. Comunícate con el centro para confirmar su ubicación.                                                                                                                | Native review pending |
| `website`           | Visitar sitio web                                                                                                                                                                                                         | Native review pending |
| `websiteFacility`   | Visitar el sitio web de {name} (se abre en una pestaña nueva)                                                                                                                                                             | Native review pending |
| `sourceNote`        | Nota de CDPH en inglés (confirma la situación actual)                                                                                                                                                                     | Native review pending |
| `alsoListedAs`      | También aparece como                                                                                                                                                                                                      | Native review pending |

## Finder navigation and type selector — 2026-11-20

Reused existing interface label “Encuentra un centro de capacitación” for the requested Spanish menu link and “Earn and Learn” for the Training type choice. Removed the separate “Solo Earn and Learn” checkbox label. No newly translated strings. Existing native-review status remains pending.

## Carousel footer control — 2026-12-01

New interface strings, native review pending: “Pausar las diapositivas automáticas”; “Reanudar las diapositivas automáticas”; “Diapositivas automáticas pausadas por la configuración del dispositivo”. Added to content/ui/widgets.json. No existing Spanish page copy changed.


## QA tracker corrections approved — 2026-12-01

Owner authorized the remaining workbook corrections: “¿Por qué elegir? Earn and Learn” → “¿Por qué elegir Earn and Learn?”; “Gana y Aprende” → “Earn and Learn”; retain Spanish certification labels as plain text without the unavailable Spanish page links. Spanish nursing FAQ links now point to the correct existing LVN/RN sections, and long-term-care cards deep-link to their matching headings. Existing “Contacto” is reused for the English contact-page destination; no new translation invented. Spanish campaign pages retain captured public copy. Toolkit preview/download now use the already-listed Spanish toolkit.


## QA tracker round 2 — approved 2026-12-04

Owner-approved tracker round 2, Spanish tab row 21: replace linked labels Enfermero Vocacional with Enfermera Vocacional con Licencia, and Enfermero Registrado with Enfermera Registrada. Rows 20/22/23: remove timeline download control and route campaign provider buttons to the existing Spanish finder. Row 8 arrow change remains on hold.


## Spanish interface review 3 — owner-approved 2026-12-07

Owner approved all 15 supplied wording edits and authorized lint, merge and publication. Source: QCHF Content and Privacy Review and Approval-3.docx. Privacy strings and all unedited strings remain unchanged.

| Group | Key | Previous | Approved |
|---|---|---|---|
| Signup messages | accepted | Se recibió el envío de prueba. No se creó ninguna suscripción. | Envío de prueba recibido. No se creó ninguna suscripción. |
| Signup messages | name | Escribe tu nombre. | Ingresa tu nombre. |
| Signup messages | zip | Escribe un código postal válido. | Ingresa un código postal válido. |
| Signup messages | email | Escribe una dirección de correo electrónico válida. | Ingresa un correo electrónico válido. |
| Signup messages | phone | Escribe un número de teléfono válido con el código del país. | Ingresa un teléfono válido con el código del país. |
| Signup messages | required | Este campo es obligatorio. | Campo obligatorio. |
| Search messages | unavailable | La búsqueda no está disponible. Inténtalo de nuevo. | Búsqueda no disponible. Inténtalo de nuevo. |
| Video and page controls | previous | Diapositiva anterior | Anterior |
| Video and page controls | next | Diapositiva siguiente | Siguiente |
| Video and page controls | playVideo | Reproducir video | Reproducir |
| Video and page controls | closeVideo | Cerrar video | Cerrar |
| Video and page controls | expandContents | Expandir tabla de contenido | Expandir tabla |
| Video and page controls | collapseContents | Contraer tabla de contenido | Contraer tabla |
| Menu and navigation controls | closeMenu | Cerrar menú | Cerrar |
| Menu and navigation controls | openMenu | Abrir menú | Abrir |


### Chatbot fixed crisis response - owner approved 2026-12-09

Siento que estés pasando por esto. Si estás en peligro inmediato, contacta a los servicios de emergencia de tu localidad. En Estados Unidos, puedes llamar o enviar un mensaje de texto al 988 para recibir apoyo en una crisis.

Separate fixed safety response, not Career Seekers knowledge or a change to frozen page copy. Exact EN/ES wording approved in chat.


### Chatbot launcher greeting - 2026-12-09

New interface wording: ¿Tienes preguntas? ¡Chatea con nosotros!

Owner requested an in-language equivalent of "Have Questions? Chat with us!". Added as interface copy; frozen page content is unchanged.


### Chatbot dialog title - owner approved 2026-12-09

Tu Asistente CNAP

Exact wording supplied by the owner in chat; English title is "Your CNAP Assistant".


## 2026-12-14 - Chatbot nearby-facility interface

New interface strings supporting the owner-requested ZIP search (page copy unchanged):
- `intro`: Estas son algunas opciones de capacitación cercanas que figuran en el directorio. Las distancias son aproximadas y se miden en línea recta desde el área de tu código postal; no son distancias de manejo.
- `next`: Consulta el buscador para ver más opciones. Contacta a cada centro para confirmar la disponibilidad actual, los horarios y los requisitos de capacitación.
- `unknown`: No pude localizar esa área de código postal en los datos del buscador. Puedes consultar el buscador por ciudad o condado.
- `ambiguous`: Encontré más de un área de código postal en tu mensaje, así que no elegí una al azar. En el buscador puedes seleccionar el área que quieres consultar.
- `empty`: No encontré centros de capacitación con ubicación registrada a menos de 50 millas de esa área de código postal. El buscador también incluye proveedores en línea y centros sin ubicación registrada.
- `distance`: aprox. {miles} mi
- `zipArea`: estimación basada en el área del código postal del centro
- `earnAndLearn`: Earn and Learn


## 2026-12-15 - Feedback tracker 3, Spanish row 17

Owner-approved removal of discontinued program hyperlink: retained its exact Spanish text as plain text. No Spanish wording changed or added. Spanish row 20 retains both existing graphics with corrected responsive sizing.


## 2026-12-15 - Career Seekers handoff to Employers

New chatbot interface wording (English-only Employer destination): Para obtener información sobre CNAP para empleadores y administradores de centros, visita la sección Employers, disponible en inglés. Para asistencia personal, escribe a info@yourcnastory.org.
No Spanish page copy changed.


## 2026-12-15 — Tracker 4 row 16 — approved link removal
/es/carreras/carreras-en-servicios-sociales/: removed remaining SSDONLINE3 hyperlink from “Social Services Designee Certification” in the Certifications list. Exact wording retained as plain text; no Spanish string edited or added. Owner approved proceeding in chat.
