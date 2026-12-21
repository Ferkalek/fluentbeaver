# Codebase Audit — FluentBeaver

No source files were modified during this audit. `tsc` and `next build` could not be run because `node_modules` is absent and the package registry is unreachable from the audit environment; all findings are from static inspection.

## 1. Inventory and module responsibilities

| File | Size | Responsibility |
|---|---:|---|
| `app/layout.tsx` | 22 lines | Root layout, metadata, viewport, manifest/icons, imports global CSS |
| `app/page.tsx` | 370 lines | Entire application: types, utilities, parsers, learning logic, persistence, PWA lifecycle, all UI screens and modals |
| `app/api/sheets/route.ts` | 27 lines | Next route handler: validates Google Sheets URL, fetches CSV export, returns JSON |
| `app/globals.css` | 9 very long lines (~24 KB) | All styling, responsive rules, accessibility/motion rules |
| `public/sw.js` | 27 lines | Service worker: app-shell precache, navigation network-first, static cache-first |
| `public/manifest.webmanifest` | 16 lines | PWA metadata |
| `pages/_1…_4/` | 844 KB | HTML/PNG design mockups checked into the repo |
| `package.json`, `tsconfig.json`, `.gitignore` | — | Tooling configuration |

There are no shared modules, tests, lint/format configs, or build configuration beyond Next defaults. There is no `package-lock.json` in the repo — it is listed in `.gitignore`.

## 2. Entry points and execution flows

**Entry points**
- `app/layout.tsx` wraps `app/page.tsx` for `/`.
- `GET /api/sheets?url=...` is the only server endpoint.
- `public/sw.js` is registered from the page in production only.

**Flow A — Startup / persistence**
1. `Home` mounts with `ready = false`, rendering the loading cover (SSR and first client render match).
2. `useEffect` (lines 125–148) reads `localStorage["fluentbeaver-data-v1"]`, parses it, and casts the result to `Deck[]` without validation.
3. It initializes online/offline state, PWA install prompt state, and service-worker registration. In development it unregisters old `/sw.js` registrations and deletes `fluentbeaver-shell-v1` cache.
4. A second effect (line 150) writes the whole `decks` array to localStorage on every change once `ready` is true.

**Flow B — Deck creation and import**
- `createDeck` (184–193) combines deck name with `previewWords`.
- Google path: `importSheet` (169–182) calls `/api/sheets`, receives `{csv}`, then `parseCsv → toWords → previewWords`. The server route validates the URL, fetches `https://docs.google.com/spreadsheets/d/<id>/export?format=csv&gid=<gid>` with a 12s timeout, rejects HTML responses, and returns CSV or `{error}`.
- Text path: `importTextList` (195–204) runs `parseVocabularyText`, caps displayed errors at 4, and fills `previewWords`.
- Submit guard at line 187: in text mode, non-empty text with no parsed preview blocks creation.
- Switching import tabs clears preview and errors (line 363).

**Flow C — Word management**
- `saveWord` (214–237) trims inputs, validates non-empty front/back, and either edits by id or appends a new word with `level: null, lastSeen: null`.
- Deletion uses immutable state updates (`removeDeck`, `removeWord`).
- Modal close resets errors/editing state; Escape closes; backdrop click closes.

**Flow D — Study session**
- `beginStudy` (239–251) computes due words: no `lastSeen` is due; otherwise wait is 3 days for level 3, 1 day for level 2, 0 for level 1/unknown. If none due, all words are used. Queue is capped at 20 ids. First queue word gets `lastSeen = now` immediately.
- `rateWord` (253–258) sets the current word’s `level` and `lastSeen`, and also marks the next queue word’s `lastSeen`. It advances `studyIndex`; `revealed` resets.
- `currentWord` is derived from `studyQueue[studyIndex]` (in `selectedDeck.words`), so editing/deleting during a session would affect lookup, though the UI does not expose those actions on the study screen.
- “Повторити ще” calls `beginStudy` again from the finished screen.

## 3. Where business logic lives

All application logic lives in `app/page.tsx`:

- **Domain model**: `Word`, `Deck`, `Modal` (lines 5–7). Level semantics (`1 | 2 | 3 | null`, level 3 = learned) are implicit and repeated at lines 89, 163, 244, 253, 328.
- **Parsing/normalization**: `parseCsv` (34–52), `parseVocabularyText` (54–81), `toWords` (83–94).
  - CSV: quotes, doubled quotes, commas, CR/LF, trimming, skipping all-empty rows. Does not strip BOM.
  - Text: first match of `/\s+[-–]\s+|[—–]|:|;| {2,}|\t+/`; Ukrainian line-numbered errors; no separator + empty-field validation.
  - Sheet rows: requires columns 0 and 1; header detection looks for word/term/original/інозем/слово/phrase/фраза **and** translation/переклад/meaning/значен in the joined first row; level only when `Number(col2)` is 1/2/3; dates accept Excel serial numbers (epoch 1899-12-30) or any `Date.parse`-able value, producing ISO or null.
- **Formatting**: `levelLabel`, `formatDate` (96–97).
- **IDs**: `newId` (10) with `crypto.randomUUID` and fallback.
- **Persistence**: storage key and JSON serialization (9, 126, 150).
- **Learning rules**: due filtering, interval mapping, queue size, and timestamp mutation (239–258).
- **PWA rules**: install prompt, standalone detection, production-only SW registration, dev cleanup (125–148, 270–275).

Server logic in `route.ts`: URL allowlist, ID extraction, `gid` resolution from query or hash (default `0`), fixed export URL construction, 12s timeout, HTML/private-sheet detection, and error-to-JSON mapping. All failures return HTTP 400.

## 4. Dependencies and coupling

- `app/page.tsx` imports only `react` — no external state, UI, date, or utility libraries. Good minimal dependency footprint.
- `app/api/sheets/route.ts` imports only `next/server`.
- No circular dependencies; no cross-module imports at all because logic is consolidated.
- Main coupling is **internal to `page.tsx`**: UI rendering, React state, storage, parsing, and learning rules share closure state and helpers.
- Cross-file coupling that is easy to break:
  - Cache name `fluentbeaver-shell-v1` is duplicated in `public/sw.js` (line 1) and `app/page.tsx` (line 143).
  - `/sw.js` path is repeated in `page.tsx` registration and unregistration.
  - Client assumes API success shape `{csv}` / error shape `{error}` and uses `response.ok`.
  - SW assumes Next asset URLs under `/_next/static/` and caches `/` as the navigation fallback.
  - `public/manifest.webmanifest` icon/start paths must match `public/` and layout metadata.
- Presence of top-level `pages/` alongside App Router `app/` could make Next treat the project as dual-router; current files are HTML only and under `_`-prefixed folders, so they likely produce no routes, but this should be confirmed by a build and the mockups moved out of `pages/`.

## 5. Modules/functions with multiple responsibilities

- **`Home` component**: state for all screens and modals, storage lifecycle, PWA lifecycle, keyboard handling, derived statistics, import orchestration, CRUD, study session, and all JSX for home/deck/study/dialogs.
- **`app/api/sheets/route.ts`**: URL validation/parsing + outbound network fetch + content validation + HTTP error mapping. Small enough, but validation is security-sensitive and not testable without HTTP.
- **`toWords`**: header detection, row filtering, level parsing, date parsing/serial conversion, and Word construction.
- **`useEffect` startup block**: persistence, online status, install prompt, and service-worker lifecycle mixed together.
- **`public/sw.js`**: install precache + asset discovery, activate cleanup, navigation strategy, static caching strategy. Small and cohesive for a SW; splitting is unnecessary, but cache-version maintenance is implicit.
- **`Icon`**: lookup map recreated on every render; fallback behavior silently falls back to `book` for unknown names.

## 6. Duplication

- Level semantics: `level === 3` repeated (163, 328), plus interval mapping (244) and rating values (253), and `level` creation literals (`null` defaults at 76, 92, 233). This is a small domain rule set that would benefit from named helpers/constants, not a framework.
- `newId` is used in three places but defined once — fine.
- Default label `'Ще не вивчалось'` appears in both `levelLabel` and `formatDate` (96–97). Contexts differ (status pill vs. date); sharing a constant is optional.
- Cache name and SW path duplicated between `page.tsx` and `sw.js` (see above).
- CSV/text headers and wording appear in UI and parsers; keep messages preserved even if constants are introduced.

## 7. Error handling and validation

**Strengths**
- API validates URL syntax, host allowlist, sheet ID presence, `gid`, HTML/private response, and has a fetch timeout.
- Client shows inline errors for sheet import, text parsing, and word fields; form has `aria-invalid`, `aria-describedby`, `role="alert"`.
- Storage parse has a `try/catch` fallback to empty library on JSON parse failure.
- SW and install APIs use `.catch` / optional types in several places.

**Gaps / risks**
- **Storage schema**: `JSON.parse(saved) as Deck[]` trusts arbitrary JSON. Valid JSON of wrong shape (e.g., `{}` or deck without `words`) crashes at `.filter/.map`, causing a blank/error screen with no boundary.
- **Storage write failures**: `localStorage.setItem` is not guarded; quota/security errors throw inside an effect. No user feedback or degraded fallback.
- **Data validation**: word/deck shapes and date strings from storage are not validated; `formatDate` can render `Invalid Date`.
- **API error semantics**: all upstream network/timeout/non-OK errors return 400 with raw `error.message` (mostly controlled messages, but timeout/network messages may be browser/runtime-specific). Upstream CSV response size is unbounded; only HTML markers are checked (no `Content-Type` check).
- **Client fetch**: no client-side abort timeout; relies on server 12s timeout.
- **CSV BOM**: a UTF-8 BOM at start would become part of the first cell/header detection.
- **Modal accessibility**: focus is not trapped or restored after close; Escape and backdrop close exist. Labels are generally good.
- **PWA cache maintenance**: cache version is hardcoded `v1`; activate only deletes non-current cache names. Old hashed `/_next/static` assets accumulate within the same cache until the version is bumped. `SHELL` precache failing if any asset is missing fails the install.
- **No error boundary** (`app/error.tsx`) for runtime render errors.

## 8. TypeScript and type safety

- `strict: true`, `noEmit: true`, `isolatedModules`, `moduleResolution: "bundler"`, `jsx: "react-jsx"`, `resolveJsonModule`, `skipLibCheck`.
- `allowJs: true`, but `include` only lists `**/*.ts` and `**/*.tsx` (plus generated Next types); `public/sw.js` is not type-checked.
- `tsconfig.json` includes `next-env.d.ts`, which is generated (not committed, currently absent).
- No `typecheck` script; type checking only happens indirectly during build/editor.
- No `noUncheckedIndexedAccess`; array indexing (`row[0]`, `row[1]`, `studyQueue[studyIndex]`) is therefore less exhaustively checked.
- Domain types are defined inline in a component file and not reusable across modules/tests.
- `React.ReactNode` relies on the global React namespace from `@types/react`; works with current types but an explicit `import type { ReactNode }` is clearer when extracting `Icon`.
- **Dependency compatibility risk**: `package.json` pins `next 16.2.1` with `react`/`react-dom 18.3.1`. Next 16 peer requirements could not be verified offline. This should be checked with a clean install/`next build` before refactoring and treated as a separate dependency decision.
- No `engines` field; current environment Node 24.

## 9. Build, lint, formatting

- Scripts: only `dev`, `build`, `start`. No `typecheck`, `test`, `lint`, or `format`.
- No ESLint/Prettier/Biome configuration or dependencies; no CI configuration.
- No tests at any level.
- Code style is consistent-ish (single quotes, no semicolons) but written as very dense single-line JSX and single-line CSS rules. Adding Prettier later would create a large mechanical diff; keep it isolated from logic changes.
- No `next.config.*`; relying on defaults.
- Repository hygiene: `pages/_*` mockups are unrelated to runtime, and `package-lock.json` is ignored rather than committed (reproducibility risk).

## 10. Risk assessment for changing individual modules

| Area | Change risk | Reason | Verification needed |
|---|---|---|---|
| `lib` parsing/extraction | Low | Pure functions, no React/network | Unit tests + manual import flows |
| API route | Medium | Security validation, network behavior, error contract | Unit tests for URL parser; mocked fetch; manual import against real sheet |
| Study scheduling | Medium | Core domain behavior not obvious from UI | Fixed-clock unit tests + manual study/reload |
| Storage | Medium–High | All user data; malformed/legacy data behavior | Unit tests on arbitrary input + browser reload/corrupt-storage test |
| `page.tsx` state wiring | Medium | Many interdependent states; subtle reset rules | Manual regression checklist + build |
| `globals.css` | Medium–High | Dense, order-sensitive responsive overrides | Visual checks at desktop/mobile/iPhone safe areas |
| `public/sw.js` | High | Offline caching and update lifecycle | Production build manual offline/update checks |
| `pages/_*` artifacts | Low | Not referenced by app | Confirm build route manifest unchanged |
| Dependencies / Next build | High | Unknown local install state/peer compatibility | Clean install + `next build` baseline first |

---

# Proposed Target Architecture

Keep it deliberately small: Next App Router app, one route, no state-management library, no service/data abstraction layer, and no design-pattern ceremony. Separate **pure application/domain logic** from **UI orchestration**, and make the server route a thin adapter over testable functions.

```
app/
  layout.tsx              # unchanged metadata/layout
  page.tsx                # React state + event handlers + JSX composition
  globals.css             # keep as-is for now
  api/sheets/route.ts     # thin HTTP adapter: query param, call lib, map response
components/
  Icon.tsx                # optional, low-priority presentational extraction
lib/
  types.ts                # Word, Deck, ReviewLevel
  ids.ts                  # newId() (or fold into words module if preferred)
  csv.ts                  # parseCsv()
  vocabulary-import.ts    # parseVocabularyText(), toWords()
  study.ts                # review wait days, due/queue selection, rating transitions
  storage.ts              # STORAGE_KEY, loadDecks(), saveDecks()
  sheets.ts               # parseSheetUrl(), fetchSheetCsv()
tests/ or co-located *.test.ts
public/sw.js              # unchanged initially
```

Guidelines:
- `lib/` modules must not import React or Next server types where avoidable, so they can be unit-tested directly.
- Keep all existing Ukrainian strings, storage key, response shapes, status codes, and scheduling rules identical.
- Do not split `page.tsx` into many screen components as part of the first pass; its JSX is tightly coupled to the single state container, and arbitrary splitting would add prop drilling without improving testability much. Revisit only if page/feature growth demands it, using the existing `home | deck | study` boundaries.
- Do not rewrite CSS or the service worker as part of this refactor; document their contracts and verify changes manually.

---

# Proposed Changes (prioritized, with rationale)

## Change 0 — Establish baseline tooling and reproducible install (highest priority, very low risk)

**Why needed:** There is currently no way to automatically verify type safety or behavior, and no lockfile for reproducible installs.

**Problem solved:** Refactors would rely solely on manual testing; dependency versions can drift; formatting/lint issues accumulate.

**Files:**
- `package.json`: add scripts `typecheck` (`tsc --noEmit`), `test`, `lint`; add dev dependencies for a test runner (`vitest` recommended, one dependency; no jsdom needed for pure logic tests) and ESLint with `eslint-config-next` (verify compatibility with installed Next version).
- `eslint.config.mjs` (new).
- Remove `package-lock.json` from `.gitignore` and commit the lockfile generated by install.
- Optionally add Prettier later as a separate mechanical commit.

**Preserved behavior:** Zero runtime behavior changes. Do not change Next/React versions or dependency versions in this step; separately verify the Next 16/React 18 peer compatibility with a clean install and `next build`.

**Verification:** `npm install`, `npm run typecheck`, `npm run lint`, `npm run build`; launch app and manually confirm home renders. Record baseline build output/route manifest.

## Change 1 — Extract Google Sheets parsing/fetching from API route into `lib/sheets.ts`

**Why needed:** Host allowlist, sheet-id extraction, `gid` resolution, and response checks are security-sensitive and currently embedded in a Next route, making unit testing awkward.

**Problem solved:** No tests protect against URL validation regressions; route mixes HTTP adaptation with parsing/network logic.

**Files:**
- `lib/sheets.ts` (new): `parseSheetUrl(input)` and server-side fetch helper (e.g. `fetchSheetCsv(shareUrl)`), throwing the same Error messages.
- `app/api/sheets/route.ts` (modify): parse query, call helpers, keep identical `NextResponse.json` success/error behavior.
- Unit tests for URL parsing and mocked fetch responses.

**Behavior that must be preserved:**
- Accepted hosts exactly `docs.google.com` and `drive.google.com`.
- ID regex `/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/`.
- `gid` taken from `url.searchParams` first, otherwise hash `gid=(\d+)`, otherwise `'0'`.
- Export URL format and `encodeURIComponent(gid)`.
- 12s `AbortSignal.timeout`, `cache: 'no-store'`.
- HTML/private detection strings, all existing error messages, HTTP 400 for all current failure paths, response shapes `{csv}` / `{error}`, and fetch redirect behavior.

**Verification:** Table-driven unit tests for valid docs/drive URLs, missing ID, wrong host, malformed URL, query/hash `gid`; mocked fetch for non-OK, HTML body, timeout/network error; manual import of a public sheet and rejection of private/invalid URLs; compare JSON responses before/after.

## Change 2 — Extract pure import parsing and domain types from `page.tsx`

**Why needed:** Parsers are pure business logic with many edge cases (quotes, separators, headers, dates) but cannot be tested independently while inside a React component.

**Problem solved:** No characterization tests for import behavior; high risk that UI edits alter parsing; duplicated `Word` shape between parsing and UI.

**Files:**
- `lib/types.ts` (new): `Word`, `Deck`, `ReviewLevel` (`1 | 2 | 3`); `Modal` remains UI-local.
- `lib/ids.ts` (new): `newId()`.
- `lib/csv.ts` (new): `parseCsv()` moved verbatim.
- `lib/vocabulary-import.ts` (new): `parseVocabularyText()`, `toWords()` moved verbatim.
- `app/page.tsx`: import from these modules; remove inline copies/types.
- Tests for all three modules plus `newId` basic uniqueness/fallback behavior if practical.

**Behavior that must be preserved:**
- CSV quote toggling, doubled quote handling, comma splitting only outside quotes, CRLF handling, cell trimming, all-empty row skipping, trailing row push, no BOM change unless explicitly approved as a separate fix.
- Text separator regex and `.exec` first-match behavior; exact line-numbered Ukrainian error messages; return all errors from `parseVocabularyText` (the `.slice(0, 4)` display cap remains in UI).
- `toWords`: row filter requiring both col0 and col1; header detection regex/lowercase joined first row; level only for `Number(col2)` equal to 1, 2, or 3; Excel serial regex and epoch 1899-12-30; `Date.parse` fallback and null for invalid; one new id per word.
- Do not normalize/migrate existing data or change emitted messages.

**Verification:** Characterization unit tests written from current code before separating commits, covering:
- Quoted commas, escaped quotes, newlines in quotes, CRLF/LF, blank rows, trimming.
- Every separator variant and malformed line; empty input; partial valid/invalid lines.
- Header/no-header detection, missing columns, levels 1/2/3/invalid, Excel serial date, ISO date, invalid date.
- Manual regression: paste all three placeholder examples and verify preview/error; import a sheet with header and dates; confirm preview count and created deck contents.

## Change 3 — Extract learning rules from `page.tsx` into `lib/study.ts`

**Why needed:** Spaced-repetition rules are the core product behavior and currently exist only inside React event handlers.

**Problem solved:** Duplicated level semantics and interval logic; impossible to test queue selection and timestamp updates without running UI; easy to accidentally change review behavior.

**Files:**
- `lib/study.ts` (new): `getReviewWaitDays(level)`, `isLearned(level)` (optional small helper for repeated `level === 3` checks), `selectStudyQueue(words, now)`, and pure transition helpers for `beginStudy`/`rateWord` word-list updates (e.g., `startStudy(words, now)` returning queue and updated words; `applyRating(words, currentId, nextId, level, now)`).
- `app/page.tsx`: `beginStudy`, `rateWord`, and learned stats call these pure helpers; React state updates remain in component.
- Unit tests with injected fixed timestamps.

**Behavior that must be preserved:**
- Due logic: `!lastSeen` due; wait days 3/1/0 for levels 3/2/1-or-unknown; comparison `now - lastSeen >= wait * 86400000`.
- If no due words, fall back to all words.
- Queue sliced to first 20 ids, array order preserved.
- Beginning a session sets only the first queued word’s `lastSeen` to now before any rating.
- Rating sets current word `level` and `lastSeen`; also sets next queued word’s `lastSeen`; last word has no next; index advances; array order and unrelated words unchanged.
- No change to `localStorage` write timing, UI strings, “Повторити ще” behavior, or timestamp format.

**Verification:** Unit tests cover fresh deck, each level interval, exact boundary at 3/1/0 days, fallback when none due, >20 words cap, session start update, rating first/middle/last word, unknown ids. Manual study flow: reveal/rate through completion, reload to confirm persistence, “Повторити ще,” and verify progress percentage/learned counts unchanged.

## Change 4 — Extract storage boundary and add shape validation (requires explicit decision on malformed data)

**Why needed:** Local storage is the only persistence layer and currently trusts unvalidated JSON and has no write failure handling.

**Problem solved:** Corrupt/partial/legacy data can crash the app on load; storage quota/security errors throw in effects; storage parsing is not unit-testable.

**Files:**
- `lib/storage.ts` (new): `STORAGE_KEY`, `parseDecks(rawJson)` or `loadDecks(storage)`, `saveDecks(storage, decks)`; shape guard for `Deck`/`Word`.
- `app/page.tsx`: effects use storage helpers.
- Unit tests with in-memory storage stub.

**Behavior that must be preserved for valid data:**
- Storage key exactly `fluentbeaver-data-v1`.
- Valid decks round-trip with exact JSON shape/fields, including optional `source`; no field renaming or migration.
- Missing value or invalid JSON still yields an empty library.
- Save still occurs after ready on every `decks` change.

**Behavior decision needed before implementation:** For valid JSON with wrong shape, choose between:
  - conservative: reject the whole payload and start empty (closest to existing “storage unavailable” fallback), or
  - salvage valid decks/words and drop malformed entries.
Recommend conservative fallback with no automatic write until user changes something, unless salvage is preferred. For write errors, recommend catching so in-memory UI keeps working rather than crashing; decide whether to surface a message or stay silent. These are resilience fixes, not pure moves, so keep them separate and approved.

**Approved decisions:**
- Malformed data: conservative — any structural violation rejects the whole payload and starts empty, and storage is not rewritten until the user changes something.
- Write errors: caught silently (`saveDecks` returns `false`); the in-memory library keeps working and no new UI text is added.
- Tests: `__tests__/storage.test.ts` (root test folder, per `AGENTS.md`).
- TODO (later, needs approval): surface a Ukrainian message when saving to the device fails, using the `saveDecks` result.

**Verification:** Unit tests for valid round-trip, missing value, malformed JSON, non-array/null/wrong deck or word shapes according to chosen policy, and storage `setItem` throwing. Manual browser check: existing data survives reload; devtools injected corrupt storage shows graceful fallback instead of crash; simulated quota error doesn’t break UI.

## Change 5 — Extract `Icon` component (low priority, low risk)

**Why needed:** Minor readability improvement; SVG path map is currently rebuilt every render inside `page.tsx`.

**Problem solved:** Small presentational concern mixed into main component; page size reduction.

**Files:** `components/Icon.tsx` (new); `app/page.tsx` imports it; use `import type { ReactNode }`.

**Preserved behavior:** Exact SVG paths, fallback to `book` for unknown names, `size` default 20, `aria-hidden="true"`, and all line-cap attributes.

**Verification:** Typecheck/build; manually compare all icon usages on home, deck, study, and modals at desktop/mobile; no unit test required initially.

## Change 6 — Repository hygiene: relocate `pages/_*` design artifacts (low priority)

**Why needed:** Top-level `pages/` is the Next Pages Router directory; checking mockup HTML/PNGs into it is confusing and may affect router detection/manifest.

**Problem solved:** Clear separation between Next routes (`app/`) and design references; smaller runtime-relevant tree.

**Files:** Move `pages/_1…_4` to e.g. `design/` or `docs/design/` (or remove if intentionally disposable — confirm first). Update nothing else unless references exist (none found).

**Preserved behavior:** Application routes and UI unchanged; mockups still available.

**Verification:** Confirm with baseline `next build` that route output is identical before/after; verify `git mv` preserves files; run app smoke test.

## Change 7 — Optional later tightening

- **TODO:** show a Ukrainian warning when `saveDecks` fails (quota/security error); today the failure is silent. This adds UI text and needs approval.
- After pure modules have tests, consider `noUncheckedIndexedAccess` and/or removing unused `allowJs`; fix resulting type issues separately.
- Add React `app/error.tsx` only after storage validation and if a recovery UI is desired (this is a behavior/UX addition).
- Prettier, if desired, in a dedicated formatting-only commit after tests exist; exclude or accept the large CSS diff knowingly.
- Do not restructure `globals.css` or `public/sw.js` at this stage: their order/caching behavior is risky and the benefit is low. Instead document the SW cache-version and asset-path coupling and verify PWA updates manually.

---

# Prioritized Phased Roadmap

1. **Phase 0 — Baseline (smallest/safest, no source logic changes)**
   - Verify clean install and resolve/confirm Next/React peer compatibility.
   - Commit lockfile; add `typecheck`, `lint`, `test` scripts/config; add pure-test runner.
   - Establish manual smoke checklist and green build baseline.

2. **Phase 1 — Server-side Sheets extraction**
   - Move `parseSheetUrl` + fetch logic to `lib/sheets.ts`, thin `route.ts`.
   - Add URL/fetch unit tests.
   - Verify manual sheet import and error cases.

3. **Phase 2 — Client pure parsing extraction**
   - Create `lib/types.ts`, `lib/ids.ts`, `lib/csv.ts`, `lib/vocabulary-import.ts` by moving code verbatim.
   - Add characterization tests for all parsing branches.
   - Verify text and Google import flows manually.

4. **Phase 3 — Study/domain rules extraction**
   - Create `lib/study.ts`; wire `beginStudy`, `rateWord`, learned counts.
   - Add fixed-clock unit tests; manually run a study session and reload.

5. **Phase 4 — Storage boundary and resilience**
   - Create `lib/storage.ts`; add validation and guarded save after approving malformed-data/write-error policy.
   - Add tests and manual corrupt-storage check.

6. **Phase 5 — Optional cleanup**
   - Extract `Icon`; move mockup artifacts out of `pages/`; adjust tsconfig flags if desired; optional isolated Prettier commit.

Each phase should be a separate small commit with tests/build/manual checks green before the next. Implementation is waiting for approval, including decisions on the Phase 4 malformed-storage fallback policy, test runner/ESLint adoption, and whether the Next/React dependency compatibility check is in scope.
