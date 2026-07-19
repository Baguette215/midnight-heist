# AGENTS.md

## Project Context

This is the Midnight Heist app repository. Focus on local game behavior, guest username flow, and leaderboard persistence.

Start with `README.md` for local setup and development workflow.

## Key Files

- `src/`: frontend application source.
- `vite.config.js`: Vite configuration.
- `.env.local`: local-only environment values; never commit secrets.

## Working Notes

- Use `npm run dev` to start the frontend development server.
- The app stores player names and leaderboard data in browser local storage.
- No external auth backend is required.
- Run the relevant checks from `package.json` before finishing code changes.
