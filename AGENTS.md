# Project Instructions

Data is stored only in the browser's localStorage.

## Structure

- `app/`: one page (`/`), the layout and `api/sheets/route.ts`
- `screens/<Name>Screen/`: screen, its `.module.scss`, and its own `components/` and `hooks/`
- `shared/components/<Name>/`: components used by several screens, plus `AppShell` (holds `AppProvider`) and `AppRouter`
- `shared/navigation.ts`: `navigate` and `redirect`
- `lib/`: pure logic, `constants.ts`, `routes.ts`, tests in `lib/__tests__/`
- `styles/`: global SCSS, variables and mixins
- `public/sw.js`: service worker
- `PLAN.md`: original refactoring plan (history; this file and the code win)

## Navigation

- Screens are chosen by the URL hash: `#/`, `#/decks/<id>`, `#/decks/<id>/study`.
- Do not add Next.js routes or use `next/navigation`: offline use depends on a single page.
- A study URL without a session goes to the deck and must not change `lastSeen`.

## Commands

- `npm run dev`: start locally
- `npm run build`: production build
- `npm run typecheck`, `npm run lint`, `npm run test`

## Workflow

- Work only on the task requested. Read related code before changing it.
- Check `PLAN.md` for context, but follow the current code and this file if they differ.
- Keep changes small and avoid unrelated refactors.
- Run available checks and the production build; report actual results.
- Ask before adding dependencies.
- Do not commit or push unless explicitly asked.

## Code

- TypeScript strict mode. No `any`. Validate data from outside (storage, CSV, API).
- Put new pure logic in `lib/`, without React or Next imports.
- Prefer simple functions. No new state library or extra layers.
- Add tests for logic you move or change, in a `__tests__/` folder in the same parent folder (`lib/csv.ts` → `lib/__tests__/csv.test.ts`).
- Put repeated or meaningful values in `lib/constants.ts`.
- Icons: use `lucide-react` through `shared/components/Icon`; do not add other icon libraries.
- Use `useId` only for element ids. Use `newId` for deck and word ids.

## Styling (SCSS)

- Shared styles go in `styles/`; component and page styles go in `.module.scss` next to them.
- Keep responsive rules with the styles they change.
- Keep rule order and appearance. Check desktop, mobile and iPhone safe areas.
- No Tailwind or UI libraries.

## Do not change without approval

- Ukrainian UI text.
- Storage key `fluentbeaver-data-v1` and saved data shape.
- API contract: `{csv}` on success, `{error}` on failure, and existing status codes.
- Review intervals: level 3 = 3 days, level 2 = 1 day, other levels = 0 days.
- Study queue size: 20 words.
- Allowed Google hosts: `docs.google.com`, `drive.google.com`.

## Service worker

- The cache name `fluentbeaver-shell-v1` is used in both `public/sw.js` and `lib/constants.ts`. Keep them the same.
- Test offline and update behavior on a production build.

## Security

- Never commit API keys, tokens, passwords, or `.env` files.
- Never fetch a user-supplied URL directly on the server.
- Build Google Sheets URLs from a validated sheet ID.
