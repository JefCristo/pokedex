# Pokédex

A concise, developer-friendly README for the Pokédex Angular application — a client for browsing Pokémon and building teams with a local GraphQL backend.

## Key Features

- Browse and search Pokémon
- View detailed Pokémon information
- Build and persist teams (local GraphQL mock server)
- Reactive state management and component-driven UI

## Tech stack

- Angular (v21+)
- Apollo / GraphQL (local mock server)
- RxJS, TypeScript
- Dev tools: `@angular/cli`, `vitest`, `prettier`

## Prerequisites

- Node.js (recommended v20+)
- npm (project uses `npm@11` but newer npm should work)

## Quickstart — Development

1. Clone the repository and install dependencies:

```bash
git clone <repo-url>
cd pokedex
npm install
```

2. Start the local GraphQL mock server (in one terminal):

```bash
node server.js
# server listens on http://localhost:4000 by default
```

3. Start the Angular development server (in another terminal):

```bash
npm start
# opens the app at http://localhost:4200
```

## Scripts

- `npm start` — run the Angular dev server (`ng serve`)
- `npm run build` — production build
- `npm run watch` — build in watch mode (development)
- `npm test` — run unit tests

These scripts are defined in `package.json`.

## Build & Production

Build the app for production with:

```bash
npm run build
```

The output will be in the `dist/` folder (Angular default).

## Testing

Run unit tests:

```bash
npm test
```

## Project layout (high level)

- `src/app/` — application code and feature modules (pokedex, teams, core)
- `src/main.ts`, `src/index.html` — app entry
- `server.js` — local GraphQL mock server used by the teams feature
- `db.js` — simple in-memory DB used by the mock server
- `common/` — shared components, services, pipes, constants

Explore the `src/app/pokedex` and `src/app/teams` folders for feature-specific components and stores.

## Contributing

- Fork and create a feature branch.
- Open a PR with a clear description and tests for new behavior.

If you want me to add templates (PR, ISSUE), CI, or code formatting rules, tell me and I'll scaffold them.

## Notes

- Ports used by the project: frontend `4200` (Angular), backend mock server `4000` (GraphQL).
- No license file is included in the repository; check with the project owner if you plan to reuse the code.

---

If you'd like, I can also:

- Add a demo GIF or screenshots
- Add CI (GitHub Actions) to run tests and builds
- Create CONTRIBUTING and ISSUE templates

Tell me which items you want next.

