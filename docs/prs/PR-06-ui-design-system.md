# PR #6 – `feat/ui-event-hub`: Design System Tokens, Generated Stats Bar & Accessibility (Session 6)

## What & why
Integrates the generated `EventStatsBar` component (`client/src/components/generated/EventStatsBar.tsx`) with live API data, establishes `client/src/styles/tokens.css`, and resolves mobile/accessibility issues (`mvp-feedback`).

## How it was built
- Explored 2 UI layout options (compact list vs. card grid + live summary strip) and integrated only the chosen stats strip without modifying backend routes.
- Replaced hard-coded CSS colors/spacing in `App.css` with tokens from `client/src/styles/tokens.css`.

## Responsive & Accessibility Checklist (Lab 06)
- [x] Works at `375 px` viewport width without horizontal scroll (`minmax(min(100%, ...))`)
- [x] All inputs, buttons, tabs, and checkboxes reachable via `Tab` with visible `3px` `:focus-visible` outline
- [x] Every form input has an explicit `<label htmlFor=...>`
- [x] Contrast ratio ≥ 4.5:1 for primary buttons (`#1d4ed8` + `#ffffff`), text (`#0f172a`), and muted text (`#475569`)
- [x] `npm test` (21 tests) and `npm run test:e2e` pass with zero broken locators

