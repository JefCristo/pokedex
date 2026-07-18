# Pokédex Application

A single-page Angular application for browsing Pokémon and building teams using GraphQL.

## Setup Instructions

### Prerequisites
- Node.js (v20+)
- npm (v11+)

### Installation

1. Clone the repository:
   ```bash
   git clone <repo-url>
   cd pokedex
```

2. Install dependencies:

```
npm install
```
3. Start the local GraphQL mock server (for teams):

```
node server.js
```

The server will run at `http://localhost:4000`.
4. In a separate terminal, start the Angular development server:

```
ng serve
```

Open `http://localhost:4200` in your browser.

## Architecture

The app uses a **custom RxJS store** (BehaviorSubject-based) for both Pokémon and teams, with selectors for filtering, sorting, and pagination. **Angular Signals** manage UI state, computed derived values, and side effects (e.g., persisting selected team to localStorage). All components are standalone, use `OnPush` change detection, and communicate via `input()`/`output()`.

- **Pokémon data**: Fetched from the public PokéAPI GraphQL endpoint (`beta.pokeapi.co`).
- **Teams data**: Managed via a local Apollo Server (`server.js`) with in-memory storage; mutations use optimistic updates.

UI states (loading, empty, error, success) are handled consistently across all async views.

## What I’d Improve with More Time

- Add virtual scrolling for the Pokédex table to improve performance with large lists.
- Implement drag-and-drop for team building using `@angular/cdk/drag-drop`.
- Add more unit tests (e.g., for the store selectors and form validators).
- Enhance error handling with more granular retry strategies (e.g., exponential backoff).
- Introduce a more robust caching layer (e.g., using a service worker or IndexedDB).

